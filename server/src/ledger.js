function memberId(value) {
  return String(value?._id || value);
}

export function calculateBalances(members, expenses, settlements = []) {
  const balances = new Map(members.map((member) => [memberId(member._id), 0]));
  for (const expense of expenses) {
    const payer = memberId(expense.paidBy);
    if (balances.has(payer)) balances.set(payer, balances.get(payer) + expense.amount);
    for (const share of expense.participants) {
      const id = memberId(share.member);
      if (balances.has(id)) balances.set(id, balances.get(id) - share.amount);
    }
  }
  for (const settlement of settlements) {
    if (settlement.status !== "completed") continue;
    const from = memberId(settlement.fromMember);
    const to = memberId(settlement.toMember);
    if (balances.has(from)) balances.set(from, balances.get(from) + settlement.amount);
    if (balances.has(to)) balances.set(to, balances.get(to) - settlement.amount);
  }
  return members.map((member) => ({
    memberId: memberId(member._id),
    name: member.name,
    balance: Math.round((balances.get(String(member._id)) + Number.EPSILON) * 100) / 100,
  }));
}

export function subtractPendingSettlements(balances, settlements) {
  const remaining = new Map(balances.map((person) => [person.memberId, person.balance]));
  for (const settlement of settlements) {
    if (settlement.status !== "pending") continue;
    const from = memberId(settlement.fromMember);
    const to = memberId(settlement.toMember);
    if (remaining.has(from)) remaining.set(from, remaining.get(from) + settlement.amount);
    if (remaining.has(to)) remaining.set(to, remaining.get(to) - settlement.amount);
  }
  return balances.map((person) => ({
    ...person,
    balance: Math.round((remaining.get(person.memberId) + Number.EPSILON) * 100) / 100,
  }));
}

export function suggestSettlements(balances) {
  const creditors = balances
    .filter(({ balance }) => balance > 0.005)
    .map(({ memberId, balance }) => ({ memberId, amount: balance }));
  const debtors = balances
    .filter(({ balance }) => balance < -0.005)
    .map(({ memberId, balance }) => ({ memberId, amount: -balance }));
  const suggestions = [];
  let debtorIndex = 0;
  let creditorIndex = 0;
  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const amount =
      Math.round(Math.min(debtors[debtorIndex].amount, creditors[creditorIndex].amount) * 100) /
      100;
    if (amount > 0)
      suggestions.push({
        fromMember: debtors[debtorIndex].memberId,
        toMember: creditors[creditorIndex].memberId,
        amount,
      });
    debtors[debtorIndex].amount = Math.round((debtors[debtorIndex].amount - amount) * 100) / 100;
    creditors[creditorIndex].amount =
      Math.round((creditors[creditorIndex].amount - amount) * 100) / 100;
    if (debtors[debtorIndex].amount < 0.005) debtorIndex++;
    if (creditors[creditorIndex].amount < 0.005) creditorIndex++;
  }
  return suggestions;
}
