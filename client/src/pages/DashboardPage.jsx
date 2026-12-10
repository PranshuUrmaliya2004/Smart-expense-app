import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  ChartNoAxesCombined,
  Check,
  CreditCard,
  Grid2X2,
  Home,
  Plus,
  Users,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { money } from "../api.js";
import { Badge } from "../components/ui/badge.jsx";
import { Button } from "../components/ui/button.jsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card.jsx";
import ActivityRow from "../components/common/ActivityRow.jsx";
import ChartEmpty from "../components/common/ChartEmpty.jsx";
import InlineEmpty from "../components/common/InlineEmpty.jsx";
import MetricCard from "../components/common/MetricCard.jsx";
import SettlementPreview from "../components/common/SettlementPreview.jsx";
import TransactionRow from "../components/common/TransactionRow.jsx";
import DistributionChart from "../components/charts/DistributionChart.jsx";
import MonthlyChart from "../components/charts/MonthlyChart.jsx";
import SpenderChart from "../components/charts/SpenderChart.jsx";
import {
  collectExpenses,
  getDashboardStats,
  getGroupDistribution,
  getMemberSpending,
  getMonthlyTotals,
  getRecentActivity,
} from "../lib/analytics.js";
import { currencyOptions } from "../lib/constants.js";

export default function DashboardPage({ groups, stats, onOpen, onCreate, onAddExpense }) {
  const [currency, setCurrency] = useState("INR");
  const availableCurrencies = [...new Set(groups.map((group) => group.currency || "INR"))];
  const visibleGroups = groups.filter((group) => (group.currency || "INR") === currency);
  const expenses = collectExpenses(visibleGroups);
  const visibleStats = getDashboardStats(visibleGroups, expenses);

  useEffect(() => {
    if (availableCurrencies.length && !availableCurrencies.includes(currency)) {
      setCurrency(availableCurrencies[0]);
    }
  }, [availableCurrencies.join(","), currency]);

  const monthly = getMonthlyTotals(expenses);
  const distribution = getGroupDistribution(visibleGroups);
  const memberSpending = getMemberSpending(visibleGroups).slice(0, 5);
  const recent = getRecentActivity(visibleGroups);
  const pending = groups
    .flatMap((group) =>
      (group.settlements || [])
        .filter((settlement) => settlement.status === "pending")
        .map((settlement) => ({ ...settlement, group }))
    )
    .slice(0, 4);

  return (
    <>
      <div className="dashboard-welcome">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> YOUR FINANCIAL HOME
          </div>
          <h1>
            Good to see you again<span className="headline-period">.</span>
          </h1>
          <p>Here’s what’s happening across your shared expenses.</p>
        </div>
        <div className="welcome-actions">
          <select
            className="currency-filter"
            aria-label="Select dashboard currency"
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
          >
            {(availableCurrencies.length ? availableCurrencies : currencyOptions).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            onClick={() => onOpen(groups[0]?._id)}
            disabled={!groups.length}
          >
            <Grid2X2 size={15} /> View groups
          </Button>
          <Button onClick={onAddExpense}>
            <Plus size={16} /> Add expense
          </Button>
        </div>
      </div>

      <div className="dashboard-stats">
        <MetricCard
          label="Total expenses"
          value={money(visibleStats.totalSpent, currency)}
          note={`Groups using ${currency}`}
          icon={Wallet}
          color="emerald"
          trend="All time"
        />
        <MetricCard
          label="Active groups"
          value={stats.activeGroups}
          note="Spaces you share"
          icon={Users}
          color="indigo"
          trend={stats.activeGroups ? "On track" : "Get started"}
        />
        <MetricCard
          label="Pending settlements"
          value={stats.pendingSettlements}
          note="Payments to follow up"
          icon={ArrowLeftRight}
          color="amber"
          trend={stats.pendingSettlements ? "Needs attention" : "All settled"}
        />
        <MetricCard
          label="People together"
          value={stats.memberCount}
          note="Across your groups"
          icon={Home}
          color="cyan"
          trend="Your circle"
        />
      </div>

      <div className="dashboard-chart-grid">
        <Card className="chart-card trend-card">
          <CardHeader>
            <div>
              <CardTitle>Expense overview</CardTitle>
              <CardDescription>Your shared spending over the last six months</CardDescription>
            </div>
            <Badge color="green">
              <span className="badge-dot" /> Live data
            </Badge>
          </CardHeader>
          <CardContent>
            <MonthlyChart data={monthly} currency={currency} />
          </CardContent>
        </Card>
        <Card className="chart-card">
          <CardHeader>
            <div>
              <CardTitle>Spending by group</CardTitle>
              <CardDescription>Where your money is going</CardDescription>
            </div>
            <button className="quiet-icon" aria-label="View analytics">
              <ArrowRight size={16} />
            </button>
          </CardHeader>
          <CardContent>
            {distribution.length ? (
              <DistributionChart data={distribution} currency={currency} />
            ) : (
              <ChartEmpty text={`Add ${currency} expenses to see your group breakdown.`} />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="dashboard-lower-grid">
        <Card className="chart-card">
          <CardHeader>
            <div>
              <CardTitle>Top spenders</CardTitle>
              <CardDescription>Who’s been paying for the group</CardDescription>
            </div>
            <Badge color="indigo">By payer</Badge>
          </CardHeader>
          <CardContent>
            {memberSpending.length ? (
              <SpenderChart data={memberSpending} currency={currency} />
            ) : (
              <ChartEmpty text={`Member spending in ${currency} will appear here.`} />
            )}
          </CardContent>
        </Card>
        <Card className="feed-card">
          <CardHeader>
            <div>
              <CardTitle>Recent activity</CardTitle>
              <CardDescription>Latest expenses across your groups</CardDescription>
            </div>
            <Link className="card-link" to="/expenses">
              See all <ArrowRight size={13} />
            </Link>
          </CardHeader>
          <CardContent>
            {recent.length ? (
              <div className="activity-list">
                {recent.slice(0, 4).map((expense) => (
                  <ActivityRow
                    key={expense._id}
                    expense={expense}
                    onClick={() => onOpen(expense.group._id)}
                  />
                ))}
              </div>
            ) : (
              <InlineEmpty
                icon={CreditCard}
                title="Nothing here yet"
                text="Add an expense to start your activity feed."
                action={onCreate}
                actionLabel="Create a group"
              />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="dashboard-bottom-grid">
        <Card className="feed-card">
          <CardHeader>
            <div>
              <CardTitle>Recent transactions</CardTitle>
              <CardDescription>Your latest shared purchases</CardDescription>
            </div>
            <Link className="card-link" to="/expenses">
              View expenses <ArrowRight size={13} />
            </Link>
          </CardHeader>
          <CardContent>
            {recent.length ? (
              <div className="transaction-table">
                {recent.slice(0, 4).map((expense) => (
                  <TransactionRow
                    key={expense._id}
                    expense={expense}
                    onClick={() => onOpen(expense.group._id)}
                  />
                ))}
              </div>
            ) : (
              <InlineEmpty
                icon={Wallet}
                title="No expenses recorded"
                text="Your group expenses will show up here."
                action={onCreate}
                actionLabel="Create a group"
              />
            )}
          </CardContent>
        </Card>
        <Card className="feed-card">
          <CardHeader>
            <div>
              <CardTitle>Needs settling</CardTitle>
              <CardDescription>Payments still marked as pending</CardDescription>
            </div>
            <Link className="card-link" to="/settlements">
              All payments <ArrowRight size={13} />
            </Link>
          </CardHeader>
          <CardContent>
            {pending.length ? (
              <div className="activity-list">
                {pending.map((settlement) => (
                  <SettlementPreview
                    key={settlement._id}
                    settlement={settlement}
                    onClick={() => onOpen(settlement.group._id)}
                  />
                ))}
              </div>
            ) : (
              <InlineEmpty
                icon={Check}
                title="You’re all caught up"
                text="No pending payments in your groups."
              />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="group-activity-strip">
        <div className="activity-strip-icon">
          <ChartNoAxesCombined size={17} />
        </div>
        <div>
          <strong>All your shared spending, in one clear view.</strong>
          <span>Review your numbers and spot trends in your analytics.</span>
        </div>
        <Link to="/analytics">
          Explore analytics <ArrowRight size={14} />
        </Link>
      </div>
    </>
  );
}
