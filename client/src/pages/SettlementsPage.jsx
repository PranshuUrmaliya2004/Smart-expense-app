import { ArrowLeftRight, ArrowRight, Check, Users } from "lucide-react";
import { money, shortDate } from "../api.js";
import { Badge } from "../components/ui/badge.jsx";
import MetricCard from "../components/common/MetricCard.jsx";
import PageIntro from "../components/common/PageIntro.jsx";

export default function SettlementsPage({ groups, onOpen }) {
  const settlements = groups.flatMap((group) =>
    (group.settlements || []).map((settlement) => ({ ...settlement, group }))
  );
  const pending = settlements.filter((item) => item.status === "pending");
  const completed = settlements.filter((item) => item.status === "completed");
  const groupedSettlements = groups.filter((group) => (group.settlements || []).length);

  return (
    <>
      <PageIntro
        eyebrow="PAYMENTS, WITHOUT THE BACK-AND-FORTH"
        title="Settlements"
        description="See what’s still pending and what your groups have already settled."
      />
      <div className="dashboard-stats settlement-stats">
        <MetricCard
          label="Pending payments"
          value={pending.length}
          note="Waiting to be settled"
          icon={ArrowLeftRight}
          color="amber"
          trend="Needs a look"
        />
        <MetricCard
          label="Completed"
          value={completed.length}
          note="Payments marked as paid"
          icon={Check}
          color="emerald"
          trend="All time"
        />
        <MetricCard
          label="Active groups"
          value={groups.length}
          note="Groups with shared expenses"
          icon={Users}
          color="indigo"
          trend="Workspace"
        />
      </div>
      {groupedSettlements.length ? (
        groupedSettlements.map((group) => {
          const items = group.settlements || [];
          return (
            <section className="content-card settlements-group" key={group._id}>
              <div className="card-heading">
                <div>
                  <h2>{group.name}</h2>
                  <p>
                    {items.length} recorded payment{items.length === 1 ? "" : "s"}
                  </p>
                </div>
                <button className="text-button" onClick={() => onOpen(group._id)}>
                  Open group <ArrowRight size={13} />
                </button>
              </div>
              <div className="settlement-timeline">
                {items.map((item) => (
                  <div className="settlement-row" key={item._id}>
                    <span
                      className={
                        item.status === "completed" ? "settlement-check paid" : "settlement-check"
                      }
                    >
                      {item.status === "completed" ? "✓" : "↗"}
                    </span>
                    <div className="settlement-info">
                      <strong>
                        {item.fromMember?.name} <span>paid</span> {item.toMember?.name}
                      </strong>
                      <span>{shortDate(item.date)}</span>
                    </div>
                    <strong className="settlement-amount">
                      {money(item.amount, group.currency)}
                    </strong>
                    <Badge color={item.status === "completed" ? "green" : "amber"}>
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </section>
          );
        })
      ) : (
        <div className="empty-panel">
          <div className="empty-illustration">
            <ArrowLeftRight size={22} />
          </div>
          <h3>No payments recorded yet</h3>
          <p>When a member pays someone back, record it in their group.</p>
        </div>
      )}
    </>
  );
}
