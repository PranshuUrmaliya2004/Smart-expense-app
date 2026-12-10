import { useState } from "react";
import { Search, Plus } from "lucide-react";
import { money, shortDate } from "../api.js";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import InlineEmpty from "../components/common/InlineEmpty.jsx";
import PageIntro from "../components/common/PageIntro.jsx";
import { categoryIcon } from "../lib/view-helpers.jsx";

export default function ExpensesPage({
  groups,
  expenses,
  search,
  setSearch,
  onOpen,
  onAddExpense,
}) {
  const [selectedGroup, setSelectedGroup] = useState("all");
  const filtered = expenses.filter((expense) => {
    const matchesGroup = selectedGroup === "all" || expense.group._id === selectedGroup;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      [expense.title, expense.category, expense.group.name, expense.paidBy?.name].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query)
      );
    return matchesGroup && matchesSearch;
  });
  const amountByCurrency = filtered.reduce((totals, expense) => {
    const currency = expense.group.currency || "INR";
    totals.set(currency, (totals.get(currency) || 0) + expense.amount);
    return totals;
  }, new Map());

  return (
    <>
      <PageIntro
        eyebrow="YOUR LEDGER"
        title="Expenses"
        description="Every shared purchase, with the details that matter."
        action={
          <Button onClick={onAddExpense}>
            <Plus size={16} /> Add expense
          </Button>
        }
      />
      <div className="expense-overview-strip">
        <div>
          <span className="eyebrow">FILTERED TOTAL</span>
          <strong>
            {amountByCurrency.size
              ? [...amountByCurrency].map(([currency, total]) => money(total, currency)).join(" · ")
              : money(0)}
          </strong>
          <span>
            {filtered.length} transaction{filtered.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="expense-filter-controls">
          <div className="search-wrap">
            <Search size={15} />
            <input
              aria-label="Search transactions"
              placeholder="Search expenses..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            aria-label="Filter by group"
            value={selectedGroup}
            onChange={(event) => setSelectedGroup(event.target.value)}
          >
            <option value="all">All groups</option>
            {groups.map((group) => (
              <option key={group._id} value={group._id}>
                {group.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Card className="expenses-table-card">
        <div className="expenses-table-head">
          <span>TRANSACTION</span>
          <span>GROUP</span>
          <span>PAID BY</span>
          <span>DATE</span>
          <span>AMOUNT</span>
          <span>CATEGORY</span>
        </div>
        {filtered.length ? (
          filtered.map((expense) => (
            <button
              className="expenses-table-row"
              key={expense._id}
              onClick={() => onOpen(expense.group._id)}
            >
              <span className="expense-name-cell">
                <span className="transaction-symbol">{categoryIcon(expense.category)}</span>
                <span>
                  <strong>{expense.title}</strong>
                  <small>
                    {expense.participants.length} participant
                    {expense.participants.length === 1 ? "" : "s"}
                  </small>
                </span>
              </span>
              <span>{expense.group.name}</span>
              <span>{expense.paidBy?.name || "Member"}</span>
              <span>{shortDate(expense.date)}</span>
              <strong>{money(expense.amount, expense.group.currency)}</strong>
              <Badge color="slate">{expense.category || "Other"}</Badge>
            </button>
          ))
        ) : (
          <InlineEmpty
            icon={Search}
            title="No expenses found"
            text={
              expenses.length
                ? "Try a different search or group filter."
                : "Create a group and add a shared expense to get started."
            }
            action={onAddExpense}
            actionLabel={expenses.length ? undefined : "Add an expense"}
          />
        )}
      </Card>
    </>
  );
}
