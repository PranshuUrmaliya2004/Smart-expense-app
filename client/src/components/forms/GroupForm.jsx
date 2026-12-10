import { useState } from "react";
import Modal from "./Modal.jsx";
import Field from "./Field.jsx";
import FormError from "./FormError.jsx";
import FormButtons from "./FormButtons.jsx";

export default function GroupForm({ group, onClose, onSave }) {
  const [form, setForm] = useState({
    name: group?.name || "",
    description: group?.description || "",
    currency: group?.currency || "INR",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(form);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={group ? "Edit group" : "Create a group"}
      subtitle={
        group ? "Update this group's details." : "Give your shared expenses a place to live."
      }
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <Field label="Group name">
          <input
            required
            maxLength="100"
            autoFocus
            placeholder="e.g. Weekend in Goa"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </Field>
        <Field label="Description">
          <input
            maxLength="500"
            placeholder="What are you sharing?"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </Field>
        <Field label="Currency">
          <select
            value={form.currency}
            onChange={(event) => setForm({ ...form, currency: event.target.value })}
          >
            <option value="INR">Indian Rupee (INR)</option>
            <option value="USD">US Dollar (USD)</option>
            <option value="EUR">Euro (EUR)</option>
            <option value="GBP">British Pound (GBP)</option>
            <option value="CAD">Canadian Dollar (CAD)</option>
            <option value="AUD">Australian Dollar (AUD)</option>
          </select>
        </Field>
        {error && <FormError message={error} />}
        <FormButtons
          onCancel={onClose}
          saving={saving}
          label={group ? "Save changes" : "Create group"}
        />
      </form>
    </Modal>
  );
}
