import { ArrowRight, CreditCard, Search } from "lucide-react";
import { money } from "../../api.js";

export default function GlobalSearch({
  search,
  setSearch,
  isOpen,
  setIsOpen,
  results,
  onOpenExpense,
}) {
  return (
    <div className="global-search">
      <Search size={16} />
      <input
        aria-label="Search expenses"
        placeholder="Search expenses or groups..."
        value={search}
        onFocus={() => setIsOpen(true)}
        onChange={(event) => {
          setSearch(event.target.value);
          setIsOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setIsOpen(false);
        }}
      />
      <kbd>⌘ K</kbd>
      {isOpen && search.trim().length >= 2 && (
        <div className="search-results">
          {results.length ? (
            results.map((expense) => (
              <button key={expense._id} onClick={() => onOpenExpense(expense)}>
                <span className="search-result-icon">
                  <CreditCard size={15} />
                </span>
                <span>
                  <strong>{expense.title}</strong>
                  <small>
                    {expense.group.name} · {expense.category || "Other"}
                  </small>
                </span>
                <b>{money(expense.amount, expense.group.currency)}</b>
              </button>
            ))
          ) : (
            <div className="search-empty">No matching expenses found.</div>
          )}
        </div>
      )}
    </div>
  );
}
