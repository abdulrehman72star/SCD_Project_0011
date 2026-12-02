import { TYPES } from '../config/constants.js';
import { round2 } from '../utils/money.js';

/** @returns {{income:number, expense:number, balance:number}} */
export function summarize(transactions) {
  const total = (type) =>
    round2(transactions.filter((t) => t.type === type).reduce((sum, t) => sum + t.amount, 0));
  const income = total(TYPES.INCOME);
  const expense = total(TYPES.EXPENSE);
  return { income, expense, balance: round2(income - expense) };
}

/** @returns {{category:string,total:number,percent:number}[]} largest first */
export function expensesByCategory(transactions) {
  const totals = new Map();
  for (const t of transactions) {
    if (t.type !== TYPES.EXPENSE) continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  }
  const grand = [...totals.values()].reduce((a, b) => a + b, 0);
  return [...totals.entries()]
    .map(([category, total]) => ({
      category,
      total: round2(total),
      percent: grand === 0 ? 0 : Math.round((total / grand) * 100),
    }))
    .sort((a, b) => b.total - a.total);
}
