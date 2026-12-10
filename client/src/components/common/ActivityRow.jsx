import { CreditCard } from "lucide-react";
import { money } from "../../api.js";

export default function ActivityRow({ expense, onClick }) {
  return (
    <button className="activity-row" onClick={onClick}>
      <span className="activity-glyph">
        <CreditCard size={16} />
      </span>
      <span className="activity-copy">
        <strong>{expense.title}</strong>
        <small>
          {expense.group.name} · {expense.paidBy?.name || "Member"} paid
        </small>
      </span>
      <span className="activity-amount">{money(expense.amount, expense.group.currency)}</span>
    </button>
  );
}
