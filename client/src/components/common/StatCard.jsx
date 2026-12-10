export default function StatCard({ label, value, note, icon, tint }) {
  return (
    <div className="stat-card">
      <span className={`stat-icon ${tint}`}>{icon}</span>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-note">{note}</span>
    </div>
  );
}
