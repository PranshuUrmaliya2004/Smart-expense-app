import { motion } from "framer-motion";

export default function MetricCard({ label, value, note, icon: Icon, color, trend }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
      className={`metric-card metric-${color}`}
    >
      <div className="metric-card-top">
        <span className="metric-icon">
          <Icon size={18} strokeWidth={1.8} />
        </span>
        <span className="metric-trend">{trend}</span>
      </div>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
      <span className="metric-note">{note}</span>
    </motion.div>
  );
}
