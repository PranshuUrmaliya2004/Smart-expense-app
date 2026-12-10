const chartColors = [
  "#10b981",
  "#6366f1",
  "#06b6d4",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#ef4444",
  "#22c55e",
];

export function collectExpenses(groups) {
  return groups.flatMap((group) =>
    (group.expenses || []).map((expense) => ({ ...expense, group }))
  );
}

export function getDashboardStats(groups, expenses) {
  const settlements = groups.flatMap((group) => group.settlements || []);
  const memberIds = new Set(
    groups.flatMap((group) => (group.members || []).map((member) => member._id))
  );
  return {
    totalSpent: expenses.reduce((sum, expense) => sum + expense.amount, 0),
    activeGroups: groups.length,
    pendingSettlements: settlements.filter((item) => item.status === "pending").length,
    memberCount: memberIds.size,
    settlements,
  };
}

export function getMonthlyTotals(expenses, now = new Date()) {
  const months = [];
  for (let offset = 5; offset >= 0; offset--) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: new Intl.DateTimeFormat("en", { month: "short" }).format(date),
      expenses: 0,
    });
  }

  const monthByKey = new Map(months.map((month) => [month.key, month]));
  for (const expense of expenses) {
    const date = new Date(expense.date);
    const month = monthByKey.get(`${date.getFullYear()}-${date.getMonth()}`);
    if (month) month.expenses += expense.amount;
  }
  return months;
}

export function getGroupDistribution(groups) {
  return groups
    .map((group, index) => ({
      name: group.name,
      value: (group.expenses || []).reduce((sum, expense) => sum + expense.amount, 0),
      color: chartColors[index % chartColors.length],
    }))
    .filter((group) => group.value > 0);
}

export function getCategoryDistribution(expenses) {
  const totals = new Map();
  for (const expense of expenses) {
    const category = expense.category || "Other";
    totals.set(category, (totals.get(category) || 0) + expense.amount);
  }
  return [...totals].map(([name, value], index) => ({
    name,
    value,
    color: chartColors[index % chartColors.length],
  }));
}

export function getMemberSpending(groups) {
  const totals = new Map();
  for (const group of groups) {
    for (const expense of group.expenses || []) {
      const name = expense.paidBy?.name || "Unknown member";
      totals.set(name, (totals.get(name) || 0) + expense.amount);
    }
  }
  return [...totals]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function getRecentActivity(groups) {
  return collectExpenses(groups)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);
}

export function getSettlementSuccessRate(groups) {
  const settlements = groups.flatMap((group) => group.settlements || []);
  if (!settlements.length) return 0;
  const completed = settlements.filter((item) => item.status === "completed").length;
  return Math.round((completed / settlements.length) * 100);
}
