import { useState } from "react";
import { money } from "../../api.js";
import { memberName } from "../../lib/view-helpers.jsx";
import Modal from "./Modal.jsx";
import Field from "./Field.jsx";
import FormError from "./FormError.jsx";
import FormButtons from "./FormButtons.jsx";

export default function SettlementForm({ group, onClose, onSave }) {
  const possiblePayments = group.suggestedSettlements || [];
  const members = group.members || [];
  const firstSuggestion = possiblePayments[0];
  const [fromMember, setFromMember] = useState(firstSuggestion?.fromMember || "");
  const [toMember, setToMember] = useState(firstSuggestion?.toMember || "");
  const [amount, setAmount] = useState(firstSuggestion ? String(firstSuggestion.amount) : "");
  const [status, setStatus] = useState("completed");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function selectSuggestedPayment(value) {
    const suggestion = possiblePayments[Number(value)];
    if (suggestion) {
      setFromMember(suggestion.fromMember);
      setToMember(suggestion.toMember);
      setAmount(String(suggestion.amount));
    }
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({ fromMember, toMember, amount: Number(amount), status });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Record a payment"
      subtitle="Keep balances up to date when someone pays back."
      onClose={onClose}
    >
      <form onSubmit={submit}>
        {possiblePayments.length > 0 && (
          <Field label="Suggested payment">
            <select
              defaultValue="0"
              onChange={(event) => selectSuggestedPayment(event.target.value)}
            >
              {possiblePayments.map((item, index) => (
                <option key={`${item.fromMember}-${item.toMember}`} value={index}>
                  {memberName(members, item.fromMember)} → {memberName(members, item.toMember)} ·{" "}
                  {money(item.amount, group.currency)}
                </option>
              ))}
            </select>
          </Field>
        )}
        <div className="form-grid">
          <Field label="Paid by">
            <select
              required
              value={fromMember}
              onChange={(event) => setFromMember(event.target.value)}
            >
              <option value="">Choose member</option>
              {members.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Paid to">
            <select required value={toMember} onChange={(event) => setToMember(event.target.value)}>
              <option value="">Choose member</option>
              {members.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label={`Amount (${group.currency})`}>
          <input
            required
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0.00"
          />
        </Field>
        <Field label="Payment status">
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="completed">Already paid</option>
            <option value="pending">Still pending</option>
          </select>
        </Field>
        {error && <FormError message={error} />}
        <FormButtons onCancel={onClose} saving={saving} label="Save payment" />
      </form>
    </Modal>
  );
}
