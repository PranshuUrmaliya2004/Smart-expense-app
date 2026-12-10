import assert from "node:assert/strict";
import test from "node:test";
import { calculateBalances, subtractPendingSettlements, suggestSettlements } from "./ledger.js";

const members = [
  { _id: "alex", name: "Alex" },
  { _id: "sam", name: "Sam" },
  { _id: "jo", name: "Jo" },
];

test("splits an expense into payer credit and participant shares", () => {
  const balances = calculateBalances(members, [
    {
      paidBy: "alex",
      amount: 90,
      participants: [
        { member: "alex", amount: 30 },
        { member: "sam", amount: 30 },
        { member: "jo", amount: 30 },
      ],
    },
  ]);

  assert.deepEqual(
    balances.map((person) => person.balance),
    [60, -30, -30]
  );
});

test("only completed settlements change balances", () => {
  const expenses = [
    {
      paidBy: "alex",
      amount: 60,
      participants: [
        { member: "alex", amount: 30 },
        { member: "sam", amount: 30 },
      ],
    },
  ];
  const settlements = [
    { fromMember: "sam", toMember: "alex", amount: 10, status: "pending" },
    { fromMember: "sam", toMember: "alex", amount: 5, status: "completed" },
  ];

  const balances = calculateBalances(members, expenses, settlements);
  assert.deepEqual(
    balances.map((person) => person.balance),
    [25, -25, 0]
  );
});

test("supports populated MongoDB member references", () => {
  const balances = calculateBalances(members, [
    {
      paidBy: { _id: "alex", name: "Alex" },
      amount: 20,
      participants: [
        { member: { _id: "alex", name: "Alex" }, amount: 10 },
        { member: { _id: "sam", name: "Sam" }, amount: 10 },
      ],
    },
  ]);

  assert.deepEqual(
    balances.map((person) => person.balance),
    [10, -10, 0]
  );
});

test("reserves pending payments when suggesting the remaining payments", () => {
  const balances = calculateBalances(members, [
    {
      paidBy: "alex",
      amount: 60,
      participants: [
        { member: "alex", amount: 20 },
        { member: "sam", amount: 20 },
        { member: "jo", amount: 20 },
      ],
    },
  ]);
  const remaining = subtractPendingSettlements(balances, [
    {
      fromMember: "sam",
      toMember: "alex",
      amount: 10,
      status: "pending",
    },
  ]);

  assert.deepEqual(suggestSettlements(remaining), [
    { fromMember: "sam", toMember: "alex", amount: 10 },
    { fromMember: "jo", toMember: "alex", amount: 20 },
  ]);
});

test("suggests payments that settle every non-zero balance", () => {
  const suggestions = suggestSettlements([
    { memberId: "alex", balance: 50 },
    { memberId: "sam", balance: -20 },
    { memberId: "jo", balance: -30 },
  ]);

  assert.deepEqual(suggestions, [
    { fromMember: "sam", toMember: "alex", amount: 20 },
    { fromMember: "jo", toMember: "alex", amount: 30 },
  ]);
});

test("assigns cents deterministically when splitting between people", () => {
  const balances = calculateBalances(members.slice(0, 2), [
    {
      paidBy: "alex",
      amount: 10,
      participants: [
        { member: "alex", amount: 3.34 },
        { member: "sam", amount: 3.33 },
      ],
    },
  ]);

  assert.deepEqual(
    balances.map((person) => person.balance),
    [6.66, -3.33]
  );
});
