import { money } from "../../api.js";
import { initials } from "../../lib/view-helpers.jsx";

export default function MemberExpenseSummary({ group }) {
  const { members = [], expenses = [], balances = [] } = group;
  const rows = members.map((member) => {
    let paid = 0;
    let share = 0;
    let expenseCount = 0;

    for (const expense of expenses) {
      if (expense.paidBy?._id === member._id) paid += expense.amount;
      const participation = expense.participants.find(
        (participant) => participant.member?._id === member._id
      );
      if (participation) {
        share += participation.amount;
        expenseCount++;
      }
    }

    const balance = balances.find((person) => person.memberId === member._id)?.balance || 0;
    return { member, paid, share, expenseCount, balance };
  });

  return (
    <section className="content-card member-summary-card">
      <div className="card-heading">
        <div>
          <h2>Member expense summary</h2>
          <p>What each person paid and their share of group expenses.</p>
        </div>
      </div>
      {rows.length ? (
        <div className="summary-table-wrap">
          <table className="summary-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Paid</th>
                <th>Share</th>
                <th>Expenses</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ member, paid, share, expenseCount, balance }) => (
                <tr key={member._id}>
                  <td>
                    <span className="summary-member">
                      <span className="avatar">{initials(member.name)}</span>
                      <strong>{member.name}</strong>
                    </span>
                  </td>
                  <td>{money(paid, group.currency)}</td>
                  <td>{money(share, group.currency)}</td>
                  <td>{expenseCount}</td>
                  <td>
                    <span
                      className={
                        balance > 0.005 ? "positive" : balance < -0.005 ? "negative" : "neutral"
                      }
                    >
                      {Math.abs(balance) < 0.005
                        ? "Settled up"
                        : `${balance > 0 ? "+" : "−"}${money(Math.abs(balance), group.currency)}`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="inline-empty small-empty">
          <p>Add group members to see their expense summary.</p>
        </div>
      )}
    </section>
  );
}
