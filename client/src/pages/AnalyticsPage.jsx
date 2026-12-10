import { useEffect, useState } from "react";
import { Check, CircleDollarSign, Wallet } from "lucide-react";
import { money } from "../api.js";
import { Badge } from "../components/ui/badge.jsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card.jsx";
import ChartEmpty from "../components/common/ChartEmpty.jsx";
import MetricCard from "../components/common/MetricCard.jsx";
import PageIntro from "../components/common/PageIntro.jsx";
import DistributionChart from "../components/charts/DistributionChart.jsx";
import MonthlyChart from "../components/charts/MonthlyChart.jsx";
import SpenderChart from "../components/charts/SpenderChart.jsx";
import {
  collectExpenses,
  getCategoryDistribution,
  getMemberSpending,
  getMonthlyTotals,
  getSettlementSuccessRate,
} from "../lib/analytics.js";
import { currencyOptions } from "../lib/constants.js";

export default function AnalyticsPage({ groups }) {
  const [currency, setCurrency] = useState("INR");
  const availableCurrencies = [...new Set(groups.map((group) => group.currency || "INR"))];
  const visibleGroups = groups.filter((group) => (group.currency || "INR") === currency);
  const visibleExpenses = collectExpenses(visibleGroups);
  const monthly = getMonthlyTotals(visibleExpenses);
  const categories = getCategoryDistribution(visibleExpenses);
  const spenders = getMemberSpending(visibleGroups).slice(0, 7);
  const totalSpent = visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const successRate = getSettlementSuccessRate(groups);
  const completed = groups
    .flatMap((group) => group.settlements || [])
    .filter((item) => item.status === "completed").length;
  const allSettlements = groups.flatMap((group) => group.settlements || []).length;

  useEffect(() => {
    if (availableCurrencies.length && !availableCurrencies.includes(currency)) {
      setCurrency(availableCurrencies[0]);
    }
  }, [availableCurrencies.join(","), currency]);

  return (
    <>
      <PageIntro
        eyebrow="YOUR NUMBERS, CLEARER"
        title="Analytics"
        description="Understand your spending patterns and how your groups settle up."
        action={
          <div className="analytics-actions">
            <select
              className="currency-filter"
              aria-label="Select analytics currency"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
            >
              {(availableCurrencies.length ? availableCurrencies : currencyOptions).map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <Badge color="green">
              <span className="badge-dot" /> Based on your data
            </Badge>
          </div>
        }
      />
      <div className="analytics-kpis">
        <MetricCard
          label="Total group spending"
          value={money(totalSpent, currency)}
          note={`${visibleExpenses.length} ${currency} expenses`}
          icon={Wallet}
          color="emerald"
          trend="All time"
        />
        <MetricCard
          label="Average expense"
          value={money(visibleExpenses.length ? totalSpent / visibleExpenses.length : 0, currency)}
          note="Across all transactions"
          icon={CircleDollarSign}
          color="indigo"
          trend="Per transaction"
        />
        <MetricCard
          label="Settlements completed"
          value={`${successRate}%`}
          note={`${completed} of ${allSettlements} payments`}
          icon={Check}
          color="cyan"
          trend="Success rate"
        />
      </div>
      <div className="analytics-chart-grid">
        <Card className="chart-card analytics-main-chart">
          <CardHeader>
            <div>
              <CardTitle>Monthly spending</CardTitle>
              <CardDescription>Six-month shared expense trend · {currency}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <MonthlyChart data={monthly} currency={currency} />
          </CardContent>
        </Card>
        <Card className="chart-card">
          <CardHeader>
            <div>
              <CardTitle>Category split</CardTitle>
              <CardDescription>Expense distribution by category · {currency}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {categories.length ? (
              <DistributionChart data={categories} currency={currency} />
            ) : (
              <ChartEmpty text="Add categorized expenses to see this chart." />
            )}
          </CardContent>
        </Card>
        <Card className="chart-card analytics-spenders">
          <CardHeader>
            <div>
              <CardTitle>Top payers</CardTitle>
              <CardDescription>Group members by expenses paid · {currency}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {spenders.length ? (
              <SpenderChart data={spenders} currency={currency} />
            ) : (
              <ChartEmpty text="Member spending will appear here." />
            )}
          </CardContent>
        </Card>
        <Card className="success-card">
          <span className="success-icon">
            <Check size={18} />
          </span>
          <span className="eyebrow">SETTLEMENT HEALTH</span>
          <strong>{successRate}%</strong>
          <p>of recorded paybacks are complete.</p>
          <div className="success-progress">
            <span style={{ width: `${successRate}%` }} />
          </div>
          <small>
            {completed} completed <span>·</span> {allSettlements - completed} pending
          </small>
        </Card>
      </div>
    </>
  );
}
