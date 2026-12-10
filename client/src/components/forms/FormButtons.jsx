export default function FormButtons({ onCancel, saving, label }) {
  return (
    <div className="form-buttons">
      <button type="button" className="button button-outline" onClick={onCancel}>
        Cancel
      </button>
      <button className="button button-dark" disabled={saving}>
        {saving ? "Saving…" : label}
      </button>
    </div>
  );
}
