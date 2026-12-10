import { Users } from "lucide-react";
import { motion } from "framer-motion";
import { money } from "../../api.js";

export default function GroupCard({ group, onClick }) {
  const colors = ["mint", "lavender", "peach", "blue"];
  const color = colors[(group.name.charCodeAt(0) || 0) % colors.length];

  return (
    <motion.button
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
      className="group-card"
      onClick={onClick}
    >
      <div className="group-card-top">
        <span className={`group-mark ${color}`}>{group.name.slice(0, 1).toUpperCase()}</span>
        <span className="card-arrow">↗</span>
      </div>
      <strong>{group.name}</strong>
      <span className="group-description">
        {group.description || "A shared space for expenses"}
      </span>
      <div className="group-card-bottom">
        <span>
          <Users size={13} /> {group.members?.length || 0} members
        </span>
        <span>{money(group.totalSpent, group.currency)}</span>
      </div>
      <div className="group-progress">
        <span
          style={{
            width: `${group.expenseCount ? Math.min(100, 25 + group.expenseCount * 8) : 8}%`,
          }}
        />
      </div>
    </motion.button>
  );
}
