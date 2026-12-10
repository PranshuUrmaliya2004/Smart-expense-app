import { Router } from "express";
import mongoose from "mongoose";
import { Expense, Group, Member, Settlement } from "./models.js";
import { calculateBalances, subtractPendingSettlements, suggestSettlements } from "./ledger.js";
import { requireAuth } from "./middleware/authenticate.js";

const router = Router();
router.use(requireAuth);

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function validId(id) {
  return mongoose.isValidObjectId(id);
}

function parseAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0)
    throw httpError(400, "Amount must be greater than zero.");
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

async function groupMembers(groupId) {
  return Member.find({ group: groupId }).sort({ createdAt: 1 });
}

async function groupLedger(groupId) {
  const [members, expenses, settlements] = await Promise.all([
    groupMembers(groupId),
    Expense.find({ group: groupId })
      .sort({ date: -1 })
      .populate("paidBy", "name")
      .populate("participants.member", "name"),
    Settlement.find({ group: groupId })
      .sort({ date: -1 })
      .populate("fromMember", "name")
      .populate("toMember", "name"),
  ]);
  return { members, expenses, settlements };
}

async function getGroupOr404(request, id) {
  if (!validId(id)) throw httpError(400, "Invalid group id.");
  const group = await Group.findOne({ _id: id, owner: request.user._id });
  if (!group) throw httpError(404, "Group not found.");
  return group;
}

function participantShares({ amount, splitType, participantIds, shares }) {
  if (!Array.isArray(participantIds) || participantIds.length === 0) {
    throw httpError(400, "Select at least one participant.");
  }
  const ids = participantIds.map(String);
  if (new Set(ids).size !== ids.length || ids.some((id) => !validId(id))) {
    throw httpError(400, "Participants must be unique valid members.");
  }

  if (splitType === "equal") {
    const cents = Math.round(amount * 100);
    const base = Math.floor(cents / ids.length);
    let remainder = cents - base * ids.length;
    return ids.map((member) => ({ member, amount: (base + (remainder-- > 0 ? 1 : 0)) / 100 }));
  }

  if (!Array.isArray(shares) || shares.length !== ids.length) {
    throw httpError(400, "Provide one share for every participant.");
  }
  const byId = new Map(shares.map((share) => [String(share.memberId), Number(share.value)]));
  if (byId.size !== ids.length || ids.some((id) => !byId.has(id))) {
    throw httpError(400, "Share details do not match participants.");
  }

  if (splitType === "custom") {
    const result = ids.map((member) => {
      const share = byId.get(member);
      if (!Number.isFinite(share) || share < 0)
        throw httpError(400, "Custom shares must be non-negative amounts.");
      return { member, amount: Math.round(share * 100) / 100 };
    });
    const shareCents = result.reduce((sum, item) => sum + Math.round(item.amount * 100), 0);
    if (shareCents !== Math.round(amount * 100)) {
      throw httpError(400, "Custom shares must add up to the expense total.");
    }
    return result;
  }

  if (splitType === "percentage") {
    const percentages = ids.map((member) => byId.get(member));
    if (
      percentages.some((value) => !Number.isFinite(value) || value < 0) ||
      Math.abs(percentages.reduce((sum, value) => sum + value, 0) - 100) > 0.001
    ) {
      throw httpError(400, "Participant percentages must add up to 100.");
    }
    const cents = Math.round(amount * 100);
    const raw = percentages.map((value) => (cents * value) / 100);
    const allocated = raw.map(Math.floor);
    let remainder = cents - allocated.reduce((sum, value) => sum + value, 0);
    const order = raw
      .map((value, index) => ({ index, fraction: value - allocated[index] }))
      .sort((a, b) => b.fraction - a.fraction);
    for (let i = 0; i < remainder; i++) allocated[order[i].index]++;
    return ids.map((member, index) => ({ member, amount: allocated[index] / 100 }));
  }
  throw httpError(400, "Split type must be equal, percentage, or custom.");
}

router.get("/groups", async (req, res) => {
  const groups = await Group.find({ owner: req.user._id }).sort({ updatedAt: -1 });
  const result = await Promise.all(
    groups.map(async (group) => {
      const [members, expenses] = await Promise.all([
        Member.find({ group: group._id }).select("name"),
        Expense.find({ group: group._id }).select("amount"),
      ]);
      return {
        ...group.toObject(),
        members,
        expenseCount: expenses.length,
        totalSpent: expenses.reduce((sum, expense) => sum + expense.amount, 0),
      };
    })
  );
  res.json(result);
});

router.post("/groups", async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name) throw httpError(400, "Group name is required.");
  const group = await Group.create({
    owner: req.user._id,
    name,
    description: String(req.body.description || "").trim(),
    currency: String(req.body.currency || "INR").toUpperCase(),
  });
  res.status(201).json(group);
});

router.get("/groups/:id", async (req, res) => {
  const group = await getGroupOr404(req, req.params.id);
  const { members, expenses, settlements } = await groupLedger(group._id);
  const balances = calculateBalances(members, expenses, settlements);
  const remainingBalances = subtractPendingSettlements(balances, settlements);
  res.json({
    ...group.toObject(),
    members,
    expenses,
    settlements,
    balances,
    suggestedSettlements: suggestSettlements(remainingBalances),
    totalSpent: expenses.reduce((sum, expense) => sum + expense.amount, 0),
  });
});

router.put("/groups/:id", async (req, res) => {
  await getGroupOr404(req, req.params.id);
  const updates = {};
  for (const field of ["name", "description", "currency"]) {
    if (req.body[field] !== undefined)
      updates[field] =
        field === "currency"
          ? String(req.body[field]).toUpperCase()
          : String(req.body[field]).trim();
  }
  const group = await Group.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  res.json(group);
});

router.delete("/groups/:id", async (req, res) => {
  const group = await getGroupOr404(req, req.params.id);
  await Promise.all([
    Group.deleteOne({ _id: group._id }),
    Member.deleteMany({ group: group._id }),
    Expense.deleteMany({ group: group._id }),
    Settlement.deleteMany({ group: group._id }),
  ]);
  res.status(204).end();
});

router.post("/groups/:id/members", async (req, res) => {
  const group = await getGroupOr404(req, req.params.id);
  const name = String(req.body.name || "").trim();
  if (!name) throw httpError(400, "Member name is required.");
  const member = await Member.create({
    group: group._id,
    name,
    email: String(req.body.email || "").trim(),
  });
  res.status(201).json(member);
});

router.put("/members/:id", async (req, res) => {
  if (!validId(req.params.id)) throw httpError(400, "Invalid member id.");
  const member = await Member.findById(req.params.id);
  if (!member) throw httpError(404, "Member not found.");
  await getGroupOr404(req, member.group);
  const updates = {};
  if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
  if (req.body.email !== undefined) updates.email = String(req.body.email).trim();
  Object.assign(member, updates);
  await member.save();
  res.json(member);
});

router.delete("/members/:id", async (req, res) => {
  if (!validId(req.params.id)) throw httpError(400, "Invalid member id.");
  const member = await Member.findById(req.params.id);
  if (!member) throw httpError(404, "Member not found.");
  await getGroupOr404(req, member.group);
  const [expenses, settlements] = await Promise.all([
    Expense.countDocuments({
      group: member.group,
      $or: [{ paidBy: member._id }, { "participants.member": member._id }],
    }),
    Settlement.countDocuments({
      group: member.group,
      $or: [{ fromMember: member._id }, { toMember: member._id }],
    }),
  ]);
  if (expenses || settlements)
    throw httpError(
      409,
      "This member has financial records. Edit or remove those records before deleting the member."
    );
  await member.deleteOne();
  res.status(204).end();
});

router.post("/groups/:id/expenses", async (req, res) => {
  const group = await getGroupOr404(req, req.params.id);
  const amount = parseAmount(req.body.amount);
  const members = await groupMembers(group._id);
  const memberIds = new Set(members.map((member) => String(member._id)));
  const paidBy = String(req.body.paidBy || "");
  const participantIds = req.body.participantIds;
  if (!memberIds.has(paidBy)) throw httpError(400, "Payer must be a member of this group.");
  if (!Array.isArray(participantIds) || participantIds.some((id) => !memberIds.has(String(id)))) {
    throw httpError(400, "All participants must belong to this group.");
  }
  const expense = await Expense.create({
    group: group._id,
    title: String(req.body.title || "").trim(),
    category: req.body.category || "Other",
    amount,
    paidBy,
    splitType: req.body.splitType,
    participants: participantShares({
      amount,
      splitType: req.body.splitType,
      participantIds,
      shares: req.body.shares,
    }),
    date: req.body.date ? new Date(req.body.date) : new Date(),
  });
  res.status(201).json(
    await expense.populate([
      { path: "paidBy", select: "name" },
      { path: "participants.member", select: "name" },
    ])
  );
});

router.put("/expenses/:id", async (req, res) => {
  if (!validId(req.params.id)) throw httpError(400, "Invalid expense id.");
  const expense = await Expense.findById(req.params.id);
  if (!expense) throw httpError(404, "Expense not found.");
  const group = await getGroupOr404(req, expense.group);
  const data = { ...expense.toObject(), ...req.body };
  const amount = parseAmount(data.amount);
  const members = await groupMembers(group._id);
  const memberIds = new Set(members.map((member) => String(member._id)));
  const paidBy = String(data.paidBy);
  const participantIds =
    data.participantIds || data.participants.map((participant) => String(participant.member));
  if (!memberIds.has(paidBy) || participantIds.some((id) => !memberIds.has(String(id)))) {
    throw httpError(400, "Payer and participants must belong to this group.");
  }
  const shares =
    data.shares ||
    data.participants.map((participant) => ({
      memberId: String(participant.member),
      value:
        data.splitType === "percentage"
          ? (participant.amount / data.amount) * 100
          : participant.amount,
    }));
  expense.title = String(data.title || "").trim();
  expense.category = data.category || "Other";
  expense.amount = amount;
  expense.paidBy = paidBy;
  expense.splitType = data.splitType;
  expense.participants = participantShares({
    amount,
    splitType: data.splitType,
    participantIds,
    shares,
  });
  expense.date = data.date;
  await expense.save();
  res.json(
    await expense.populate([
      { path: "paidBy", select: "name" },
      { path: "participants.member", select: "name" },
    ])
  );
});

router.delete("/expenses/:id", async (req, res) => {
  if (!validId(req.params.id)) throw httpError(400, "Invalid expense id.");
  const expense = await Expense.findById(req.params.id);
  if (!expense) throw httpError(404, "Expense not found.");
  await getGroupOr404(req, expense.group);
  await expense.deleteOne();
  res.status(204).end();
});

router.post("/groups/:id/settlements", async (req, res) => {
  const group = await getGroupOr404(req, req.params.id);
  const [members, expenses, settlements] = await Promise.all([
    groupMembers(group._id),
    Expense.find({ group: group._id }),
    Settlement.find({ group: group._id }),
  ]);
  const balances = subtractPendingSettlements(
    calculateBalances(members, expenses, settlements),
    settlements
  );
  const fromMember = String(req.body.fromMember || "");
  const toMember = String(req.body.toMember || "");
  const amount = parseAmount(req.body.amount);
  const fromBalance = balances.find((item) => item.memberId === fromMember);
  const toBalance = balances.find((item) => item.memberId === toMember);
  if (!fromBalance || !toBalance || fromMember === toMember)
    throw httpError(400, "Select two different group members.");
  if (fromBalance.balance >= 0 || toBalance.balance <= 0)
    throw httpError(
      400,
      "A settlement must be paid by a member who owes money to one who is owed."
    );
  if (amount > Math.min(-fromBalance.balance, toBalance.balance) + 0.005) {
    throw httpError(400, "Settlement amount exceeds the outstanding balance.");
  }
  const settlement = await Settlement.create({
    group: group._id,
    fromMember,
    toMember,
    amount,
    status: req.body.status === "completed" ? "completed" : "pending",
    date: req.body.date ? new Date(req.body.date) : new Date(),
  });
  res.status(201).json(
    await settlement.populate([
      { path: "fromMember", select: "name" },
      { path: "toMember", select: "name" },
    ])
  );
});

router.patch("/settlements/:id", async (req, res) => {
  if (!validId(req.params.id)) throw httpError(400, "Invalid settlement id.");
  const settlement = await Settlement.findById(req.params.id);
  if (!settlement) throw httpError(404, "Settlement not found.");
  await getGroupOr404(req, settlement.group);
  if (req.body.status !== "pending" && req.body.status !== "completed")
    throw httpError(400, "Status must be pending or completed.");

  if (settlement.status !== req.body.status) {
    const [members, expenses, otherSettlements] = await Promise.all([
      groupMembers(settlement.group),
      Expense.find({ group: settlement.group }),
      Settlement.find({ group: settlement.group, _id: { $ne: settlement._id } }),
    ]);
    const balances = subtractPendingSettlements(
      calculateBalances(members, expenses, otherSettlements),
      otherSettlements
    );
    const fromBalance = balances.find(
      (person) => person.memberId === String(settlement.fromMember)
    );
    const toBalance = balances.find((person) => person.memberId === String(settlement.toMember));
    if (req.body.status === "pending" || req.body.status === "completed") {
      if (
        !fromBalance ||
        !toBalance ||
        fromBalance.balance >= 0 ||
        toBalance.balance <= 0 ||
        settlement.amount > Math.min(-fromBalance.balance, toBalance.balance) + 0.005
      ) {
        throw httpError(400, "This payment no longer fits the members' outstanding balances.");
      }
    }
  }
  settlement.status = req.body.status;
  await settlement.save();
  res.json(
    await settlement.populate([
      { path: "fromMember", select: "name" },
      { path: "toMember", select: "name" },
    ])
  );
});

router.delete("/settlements/:id", async (req, res) => {
  if (!validId(req.params.id)) throw httpError(400, "Invalid settlement id.");
  const settlement = await Settlement.findById(req.params.id);
  if (!settlement) throw httpError(404, "Settlement not found.");
  await getGroupOr404(req, settlement.group);
  await settlement.deleteOne();
  res.status(204).end();
});

export default router;
