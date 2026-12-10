import { useState } from "react";
import Modal from "./Modal.jsx";
import Field from "./Field.jsx";
import FormError from "./FormError.jsx";
import FormButtons from "./FormButtons.jsx";

export default function MemberForm({ group, member, onClose, onSave }) {
  const [name, setName] = useState(member?.name || "");
  const [email, setEmail] = useState(member?.email || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({ name, email });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={member ? "Edit member" : "Add a member"}
      subtitle={member ? `Update ${member.name}'s details.` : `Invite someone to ${group.name}.`}
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <Field label="Name">
          <input
            required
            maxLength="80"
            autoFocus
            placeholder="e.g. Alex Morgan"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label="Email address">
          <input
            type="email"
            maxLength="254"
            placeholder="alex@example.com (optional)"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        {error && <FormError message={error} />}
        <FormButtons
          onCancel={onClose}
          saving={saving}
          label={member ? "Save changes" : "Add member"}
        />
      </form>
    </Modal>
  );
}
