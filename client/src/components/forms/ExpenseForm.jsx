import { useState } from "react";
import { money } from "../../api.js";
import { today } from "../../lib/constants.js";
import { initials } from "../../lib/view-helpers.jsx";
import Modal from "./Modal.jsx";
import Field from "./Field.jsx";
import FormError from "./FormError.jsx";
import FormButtons from "./FormButtons.jsx";

export default function ExpenseForm({ group, expense, onClose, onSave }) {
  const members = group.members || [];
  const originalParticipants = expense?.participants || [];
  const [title, setTitle] = useState(expense?.title || "");
  const [category, setCategory] = useState(expense?.category || "Other");
  const [amount, setAmount] = useState(expense ? String(expense.amount) : "");
  const [paidBy, setPaidBy] = useState(expense?.paidBy?._id || members[0]?._id || "");
  const [splitType, setSplitType] = useState(expense?.splitType || "equal");
  const [date, setDate] = useState(
    expense?.date ? new Date(expense.date).toISOString().slice(0, 10) : today
  );
  const [participants, setParticipants] = useState(() =>
    expense
      ? originalParticipants.map((participant) =>
          String(participant.member?._id || participant.member)
        )
      : members.map((member) => member._id)
  );
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      originalParticipants.map((participant) => {
        const memberId = String(participant.member?._id || participant.member);
        return [
          memberId,
          expense?.splitType === "percentage"
            ? String(Number(((participant.amount / expense.amount) * 100).toFixed(2)))
            : String(participant.amount),
        ];
      })
    )
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const selectedMembers = members.filter((member) => participants.includes(member._id));
  const total = Number(amount) || 0;
  const valuesTotal = selectedMembers.reduce(
    (sum, member) => sum + (Number(values[member._id]) || 0),
    0
  );

  function toggleParticipant(id) {
    setParticipants((current) =>
      current.includes(id) ? current.filter((memberId) => memberId !== id) : [...current, id]
    );
  }

  function currentShares() {
    if (splitType === "equal") return [];
    return selectedMembers.map((member) => ({
      memberId: member._id,
      value: Number(values[member._id]) || 0,
    }));
  }

  function fillSharesEvenly() {
    if (!selectedMembers.length) return;

    const totalCents = Math.round(total * 100);
    const baseCents = Math.floor(totalCents / selectedMembers.length);
    let remainingCents = totalCents - baseCents * selectedMembers.length;
    const nextValues = { ...values };

    for (const member of selectedMembers) {
      const shareCents = baseCents + (remainingCents > 0 ? 1 : 0);
      nextValues[member._id] = (shareCents / 100).toFixed(2);
      remainingCents -= 1;
    }

    setValues(nextValues);
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (!participants.length) {
      setError("Choose at least one participant.");
      return;
    }
    if (splitType === "custom" && Math.round(valuesTotal * 100) !== Math.round(total * 100)) {
      setError("Custom shares must add up to the expense total.");
      return;
    }
    if (splitType === "percentage" && Math.abs(valuesTotal - 100) > 0.001) {
      setError("Participant percentages must add up to 100%.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSave({
        title,
        category,
        amount: total,
        paidBy,
        splitType,
        date,
        participantIds: participants,
        shares: currentShares(),
      });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={expense ? "Edit expense" : "Add an expense"}
      subtitle={`For ${group.name}.`}
      onClose={onClose}
      wide
    >
      <form onSubmit={submit}>
        <div className="form-grid">
          <Field label="What was it for?">
            <input
              required
              maxLength="120"
              autoFocus
              placeholder="e.g. Groceries"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </Field>
          <Field label="Category">
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {["Food", "Travel", "Home", "Transport", "Shopping", "Entertainment", "Other"].map(
                (item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                )
              )}
            </select>
          </Field>
          <Field label={`Amount (${group.currency})`}>
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </Field>
          <Field label="Paid by">
            <select required value={paidBy} onChange={(event) => setPaidBy(event.target.value)}>
              {members.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date">
            <input
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </Field>
        </div>
        <Field label="Split method">
          <div className="split-options">
            {["equal", "percentage", "custom"].map((type) => (
              <button
                type="button"
                className={splitType === type ? "split-option active" : "split-option"}
                key={type}
                onClick={() => setSplitType(type)}
              >
                <strong>
                  {type === "equal"
                    ? "Evenly"
                    : type === "percentage"
                      ? "By percent"
                      : "Custom amounts"}
                </strong>
                <span>
                  {type === "equal"
                    ? "Split the bill equally"
                    : type === "percentage"
                      ? "Choose each person’s share"
                      : "Set each person’s amount"}
                </span>
              </button>
            ))}
          </div>
        </Field>
        <Field label="Who took part?">
          <div className="participant-list">
            {members.map((member) => (
              <label className="participant-choice" key={member._id}>
                <input
                  type="checkbox"
                  checked={participants.includes(member._id)}
                  onChange={() => toggleParticipant(member._id)}
                />
                <span className="avatar">{initials(member.name)}</span>
                <span>{member.name}</span>
                {participants.includes(member._id) && splitType !== "equal" && (
                  <input
                    className="share-input"
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label={`${member.name}'s ${splitType === "percentage" ? "percentage" : "share"}`}
                    value={values[member._id] ?? ""}
                    placeholder={splitType === "percentage" ? "%" : "0.00"}
                    onChange={(event) => setValues({ ...values, [member._id]: event.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
        </Field>
        {splitType === "custom" && (
          <div
            className={
              Math.round(valuesTotal * 100) === Math.round(total * 100)
                ? "split-total ok"
                : "split-total"
            }
          >
            <span>
              Shares add up to {money(valuesTotal, group.currency)} of{" "}
              {money(total, group.currency)}
            </span>
            <button
              type="button"
              className="split-evenly-button"
              onClick={fillSharesEvenly}
              disabled={!selectedMembers.length}
            >
              Split equally
            </button>
          </div>
        )}
        {splitType === "percentage" && (
          <div className={Math.abs(valuesTotal - 100) <= 0.001 ? "split-total ok" : "split-total"}>
            Percentages add up to {valuesTotal.toFixed(2)}%
          </div>
        )}
        {error && <FormError message={error} />}
        <FormButtons
          onCancel={onClose}
          saving={saving}
          label={expense ? "Save changes" : "Add expense"}
        />
      </form>
    </Modal>
  );
}
