import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize, expensesByCategory } from '../js/services/ReportService.js';

const data = [
  { type: 'income', amount: 1000, category: 'Allowance' },
  { type: 'expense', amount: 0.1, category: 'Food' },
  { type: 'expense', amount: 0.2, category: 'Food' },
  { type: 'expense', amount: 300, category: 'Rent' },
];

test('summarize totals income, expenses and balance without float drift', () => {
  assert.deepEqual(summarize(data), { income: 1000, expense: 300.3, balance: 699.7 });
});

test('summarize handles an empty list', () => {
  assert.deepEqual(summarize([]), { income: 0, expense: 0, balance: 0 });
});

test('expensesByCategory groups, sorts largest first and ignores income', () => {
  const result = expensesByCategory(data);
  assert.deepEqual(result.map((r) => r.category), ['Rent', 'Food']);
  assert.equal(result[0].percent, 100);
});

test('expensesByCategory returns an empty list when there are no expenses', () => {
  assert.deepEqual(expensesByCategory([{ type: 'income', amount: 5, category: 'Salary' }]), []);
});
