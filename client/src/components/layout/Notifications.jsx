import { ArrowDownLeft, ArrowRight, Bell } from "lucide-react";
import { money } from "../../api.js";

export default function Notifications({
  groups,
  stats,
  isOpen,
  setIsOpen,
  onOpenGroup,
  onShowSettlements,
}) {
  const pendingItems = groups
    .flatMap((group) =>
      (group.settlements || [])
        .filter((item) => item.status === "pending")
        .map((item) => ({ ...item, group }))
    )
    .slice(0, 4);

  return (
    <div className="notification-wrap">
      <button
        className="top-icon-button"
        aria-label="Notifications"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell size={17} />
        {stats.pendingSettlements > 0 && <span className="notification-dot" />}
      </button>
      {isOpen && (
        <div className="notification-popover">
          <strong>Payment reminders</strong>
          {pendingItems.map((item) => (
            <button
              key={item._id}
              onClick={() => {
                setIsOpen(false);
                onOpenGroup(item.group._id);
              }}
            >
              <span className="notice-avatar">
                <ArrowDownLeft size={14} />
              </span>
              <span>
                <b>{item.fromMember?.name}</b> owes <b>{item.toMember?.name}</b>
                <small>
                  {item.group.name} · {money(item.amount, item.group.currency)}
                </small>
              </span>
            </button>
          ))}
          {stats.pendingSettlements === 0 && <p>You’re all caught up. No pending payments.</p>}
          <button
            className="notification-footer"
            onClick={() => {
              setIsOpen(false);
              onShowSettlements();
            }}
          >
            View settlements <ArrowRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
