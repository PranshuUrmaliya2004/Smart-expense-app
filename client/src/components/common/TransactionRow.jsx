import { money, shortDate } from "../../api.js";
import { categoryIcon } from "../../lib/view-helpers.jsx";

export default function TransactionRow({ expense, onClick }) {
  return (
    <button className="transaction-row" onClick={onClick}>
      <span className="transaction-symbol">{categoryIcon(expense.category)}</span>
      <span className="transaction-copy">
        <strong>{expense.title}</strong>
        <small>{expense.group.name}</small>
      </span>
      <span className="transaction-payer">{expense.paidBy?.name || "Member"}</span>
      <span className="transaction-date">{shortDate(expense.date)}</span>
      <strong className="transaction-amount">
        {money(expense.amount, expense.group.currency)}
      </strong>
    </button>
  );
}
