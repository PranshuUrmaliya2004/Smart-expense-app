import { ArrowRight } from "lucide-react";

export default function InlineEmpty({ icon: Icon, title, text, action, actionLabel }) {
  return (
    <div className="inline-empty">
      <span>
        <Icon size={18} />
      </span>
      <strong>{title}</strong>
      <p>{text}</p>
      {action && actionLabel && (
        <button className="empty-action" onClick={action}>
          {actionLabel} <ArrowRight size={12} />
        </button>
      )}
    </div>
  );
}
