import { useState } from "react";
import { apiRequest, money, shortDate } from "../api.js";
import { initials } from "../lib/view-helpers.jsx";
import StatCard from "../components/common/StatCard.jsx";
import MemberExpenseSummary from "../components/groups/MemberExpenseSummary.jsx";
import GroupForm from "../components/forms/GroupForm.jsx";
import MemberForm from "../components/forms/MemberForm.jsx";
import ExpenseForm from "../components/forms/ExpenseForm.jsx";

export default function GroupPage({
  group,
  onBack,
  onAddMember,
  onAddExpense,
  onAddSettlement,
  onDeleteGroup,
  runAction,
}) {
  const {
    members = [],
    expenses = [],
    settlements = [],
    balances = [],
    suggestedSettlements = [],
  } = group;
  const memberById = Object.fromEntries(members.map((member) => [member._id, member]));
  const [editingExpense, setEditingExpense] = useState(null);
  const [editingMember, setEditingMember] = useState(null);
  const [editingGroup, setEditingGroup] = useState(false);
  const [activeTab, setActiveTab] = useState("Overview");
  const totalPaid = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const tabs = [
    { name: "Overview", id: "group-overview" },
    { name: "Expenses", id: "group-expenses" },
    { name: "Members", id: "group-members" },
    { name: "Settlements", id: "group-settlements" },
  ];

  function showTab(tab) {
    setActiveTab(tab.name);
    document.getElementById(tab.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function deleteExpense(expense) {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    await runAction(
      () => apiRequest(`/expenses/${expense._id}`, { method: "DELETE" }),
      "Expense deleted."
    );
  }

  async function changeSettlementStatus(settlement) {
    const status = settlement.status === "completed" ? "pending" : "completed";
    await runAction(
      () =>
        apiRequest(`/settlements/${settlement._id}`, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }),
      status === "completed" ? "Settlement marked as paid." : "Settlement marked as pending."
    );
  }

  async function deleteSettlement(settlement) {
    if (!window.confirm("Remove this settlement?")) return;
    await runAction(
      () => apiRequest(`/settlements/${settlement._id}`, { method: "DELETE" }),
      "Settlement removed."
    );
  }

  return (
    <>
      <button className="back-link" onClick={onBack}>
        ← All groups
      </button>
      <div className="group-hero">
        <div className="group-hero-main">
          <span className="group-mark large mint">{group.name.slice(0, 1).toUpperCase()}</span>
          <div>
            <div className="eyebrow">GROUP SPACE</div>
            <h1>{group.name}</h1>
            <p>{group.description || "A shared space for expenses"}</p>
          </div>
        </div>
        <div className="group-actions">
          <button
            className="icon-button"
            title="Edit group"
            aria-label="Edit group"
            onClick={() => setEditingGroup(true)}
          >
            ✎
          </button>
          <button
            className="icon-button danger-hover"
            title="Delete group"
            aria-label="Delete group"
            onClick={onDeleteGroup}
          >
            ⌫
          </button>
        </div>
      </div>
      <div className="group-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            className={activeTab === tab.name ? "group-tab active" : "group-tab"}
            onClick={() => showTab(tab)}
          >
            {tab.name}
          </button>
        ))}
      </div>
      <div className="stats-grid compact-stats" id="group-overview">
        <StatCard
          label="Total spent"
          value={money(totalPaid, group.currency)}
          note="All recorded expenses"
          icon="₹"
          tint="mint"
        />
        <StatCard
          label="Group members"
          value={members.length}
          note="People in this group"
          icon="♧"
          tint="lavender"
        />
        <StatCard
          label="Expenses"
          value={expenses.length}
          note="Shared purchases"
          icon="↗"
          tint="peach"
        />
      </div>
      <div className="group-layout">
        <div className="group-main-column">
          <section className="content-card" id="group-expenses">
            <div className="card-heading">
              <div>
                <h2>Recent expenses</h2>
                <p>Keep the group’s spending up to date.</p>
              </div>
              <button className="button button-dark button-small" onClick={onAddExpense}>
                ＋ Add expense
              </button>
            </div>
            {expenses.length ? (
              <div className="expense-list">
                {expenses.map((expense) => (
                  <div className="expense-row" key={expense._id}>
                    <span className="expense-icon">
                      {expense.splitType === "equal"
                        ? "↔"
                        : expense.splitType === "custom"
                          ? "◒"
                          : "%"}
                    </span>
                    <div className="expense-info">
                      <strong>{expense.title}</strong>
                      <span>
                        {shortDate(expense.date)} · Paid by {expense.paidBy?.name || "Unknown"}
                      </span>
                    </div>
                    <div className="expense-total">
                      <strong>{money(expense.amount, group.currency)}</strong>
                      <span>{expense.participants.length} people</span>
                    </div>
                    <div className="row-actions">
                      <button
                        title="Edit expense"
                        aria-label={`Edit ${expense.title}`}
                        onClick={() => setEditingExpense(expense)}
                      >
                        ✎
                      </button>
                      <button
                        title="Delete expense"
                        aria-label={`Delete ${expense.title}`}
                        onClick={() => deleteExpense(expense)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="inline-empty">
                <span>₹</span>
                <strong>No expenses yet</strong>
                <p>Add the first shared expense to see everyone’s balance.</p>
              </div>
            )}
          </section>
          <section className="content-card settlement-card" id="group-settlements">
            <div className="card-heading">
              <div>
                <h2>Settlements</h2>
                <p>Payments between members.</p>
              </div>
              <button className="button button-outline button-small" onClick={onAddSettlement}>
                ＋ Record payment
              </button>
            </div>
            {settlements.length ? (
              <div className="settlement-list">
                {settlements.map((settlement) => (
                  <div className="settlement-row" key={settlement._id}>
                    <span
                      className={
                        settlement.status === "completed"
                          ? "settlement-check paid"
                          : "settlement-check"
                      }
                    >
                      {settlement.status === "completed" ? "✓" : "↗"}
                    </span>
                    <div className="settlement-info">
                      <strong>
                        {settlement.fromMember?.name} <span>paid</span> {settlement.toMember?.name}
                      </strong>
                      <span>{shortDate(settlement.date)}</span>
                    </div>
                    <strong className="settlement-amount">
                      {money(settlement.amount, group.currency)}
                    </strong>
                    <span
                      className={
                        settlement.status === "completed" ? "status-pill done" : "status-pill"
                      }
                    >
                      {settlement.status}
                    </span>
                    <div className="row-actions">
                      <button
                        title={
                          settlement.status === "completed" ? "Mark as pending" : "Mark as paid"
                        }
                        onClick={() => changeSettlementStatus(settlement)}
                      >
                        {settlement.status === "completed" ? "↶" : "✓"}
                      </button>
                      <button
                        title="Delete settlement"
                        onClick={() => deleteSettlement(settlement)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="inline-empty small-empty">
                <strong>No payments recorded</strong>
                <p>Record a payment when someone pays back their share.</p>
              </div>
            )}
          </section>
        </div>
        <aside className="group-side-column">
          <section className="content-card">
            <div className="card-heading">
              <div>
                <h2>Balances</h2>
                <p>After recorded payments.</p>
              </div>
            </div>
            <div className="balance-list">
              {balances.map((person) => (
                <div className="balance-row" key={person.memberId}>
                  <span className="avatar">{initials(person.name)}</span>
                  <strong>{person.name}</strong>
                  <span
                    className={
                      person.balance > 0.005
                        ? "balance-value positive"
                        : person.balance < -0.005
                          ? "balance-value negative"
                          : "balance-value neutral"
                    }
                  >
                    {Math.abs(person.balance) < 0.005
                      ? "Settled up"
                      : `${person.balance > 0 ? "+" : "−"}${money(Math.abs(person.balance), group.currency)}`}
                  </span>
                </div>
              ))}
            </div>
            {suggestedSettlements.length > 0 && (
              <div className="suggestion-box">
                <div className="eyebrow">SIMPLEST WAY TO SETTLE</div>
                {suggestedSettlements.slice(0, 3).map((suggestion, index) => (
                  <p key={index}>
                    <strong>{memberById[suggestion.fromMember]?.name}</strong> pays{" "}
                    <strong>{memberById[suggestion.toMember]?.name}</strong>{" "}
                    <b>{money(suggestion.amount, group.currency)}</b>
                  </p>
                ))}
              </div>
            )}
          </section>
          <section className="content-card members-card" id="group-members">
            <div className="card-heading">
              <div>
                <h2>Members</h2>
                <p>{members.length} people in this group</p>
              </div>
              <button
                className="add-person"
                aria-label="Add member"
                title="Add member"
                onClick={onAddMember}
              >
                ＋
              </button>
            </div>
            {members.map((member) => (
              <div className="member-row" key={member._id}>
                <span className="avatar">{initials(member.name)}</span>
                <div>
                  <strong>{member.name}</strong>
                  <span>{member.email || "Group member"}</span>
                </div>
                <button
                  className="member-edit"
                  title={`Edit ${member.name}`}
                  aria-label={`Edit ${member.name}`}
                  onClick={() => setEditingMember(member)}
                >
                  ✎
                </button>
                <button
                  className="member-delete"
                  title={`Remove ${member.name}`}
                  aria-label={`Remove ${member.name}`}
                  onClick={async () => {
                    if (!window.confirm(`Remove ${member.name} from this group?`)) return;
                    await runAction(
                      () => apiRequest(`/members/${member._id}`, { method: "DELETE" }),
                      "Member removed."
                    );
                  }}
                >
                  ×
                </button>
              </div>
            ))}
            {!members.length && (
              <div className="inline-empty small-empty">
                <p>Add people before creating expenses.</p>
              </div>
            )}
          </section>
        </aside>
      </div>
      <MemberExpenseSummary group={group} />
      {editingGroup && (
        <GroupForm
          group={group}
          onClose={() => setEditingGroup(false)}
          onSave={async (data) => {
            const done = await runAction(
              () =>
                apiRequest(`/groups/${group._id}`, {
                  method: "PUT",
                  body: JSON.stringify(data),
                }),
              "Group details updated."
            );
            if (done) setEditingGroup(false);
          }}
        />
      )}
      {editingMember && (
        <MemberForm
          group={group}
          member={editingMember}
          onClose={() => setEditingMember(null)}
          onSave={async (data) => {
            const done = await runAction(
              () =>
                apiRequest(`/members/${editingMember._id}`, {
                  method: "PUT",
                  body: JSON.stringify(data),
                }),
              "Member details updated."
            );
            if (done) setEditingMember(null);
          }}
        />
      )}
      {editingExpense && (
        <ExpenseForm
          group={group}
          expense={editingExpense}
          onClose={() => setEditingExpense(null)}
          onSave={async (data) => {
            const done = await runAction(
              () =>
                apiRequest(`/expenses/${editingExpense._id}`, {
                  method: "PUT",
                  body: JSON.stringify(data),
                }),
              "Expense updated."
            );
            if (done) setEditingExpense(null);
          }}
        />
      )}
    </>
  );
}
