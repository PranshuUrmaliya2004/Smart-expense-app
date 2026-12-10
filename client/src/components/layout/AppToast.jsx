import { Check, X } from "lucide-react";
import { motion } from "framer-motion";

export default function AppToast({ message, onClose }) {
  if (!message) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="app-toast"
      role="status"
    >
      <Check size={16} />
      {message}
      <button onClick={onClose} aria-label="Dismiss notification">
        <X size={14} />
      </button>
    </motion.div>
  );
}
