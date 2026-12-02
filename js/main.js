import { CATEGORIES } from './config/constants.js';
import { ValidationError } from './models/Transaction.js';
import { TransactionRepository } from './repositories/TransactionRepository.js';
import { BudgetRepository } from './repositories/BudgetRepository.js';
import { TransactionService } from './services/TransactionService.js';
import { BudgetService } from './services/BudgetService.js';
import { summarize, expensesByCategory } from './services/ReportService.js';
import {
  renderSummary, renderBudget, renderBreakdown, renderTransactions, fillCategories, showFormError,
} from './ui/render.js';

// --- Composition root: the only place where concrete classes are wired together ---
const transactions = new TransactionService(new TransactionRepository(window.localStorage));
const budget = new BudgetService(new BudgetRepository(window.localStorage));

const $ = (id) => document.getElementById(id);
const todayISO = () => new Date().toISOString().slice(0, 10);

function refresh() {
  const month = $('month-filter').value;
  const items = transactions.list({ month });
  const summary = summarize(items);

  renderSummary(summary);
  renderBudget(budget.status(summary.expense), Boolean(month));
  renderBreakdown(expensesByCategory(items));
  renderTransactions(items, (id) => {
    transactions.remove(id);
    refresh();
  });
}

function onTypeChange() {
  fillCategories(CATEGORIES[$('tx-type').value]);
}

function onAddTransaction(event) {
  event.preventDefault();
  try {
    transactions.add({
      type: $('tx-type').value,
      amount: $('tx-amount').value,
      category: $('tx-category').value,
      description: $('tx-description').value,
      date: $('tx-date').value,
    });
    $('tx-amount').value = '';
    $('tx-description').value = '';
    showFormError('');
    refresh();
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    showFormError(error.message);
  }
}

function onSaveBudget(event) {
  event.preventDefault();
  try {
    budget.setLimit($('budget-input').value);
    refresh();
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    renderBudget({ state: 'none' }, true);
    $('budget-status').textContent = error.message;
  }
}

function init() {
  $('month-filter').value = todayISO().slice(0, 7);
  $('tx-date').value = todayISO();
  $('budget-input').value = budget.getLimit() || '';
  onTypeChange();

  $('tx-type').addEventListener('change', onTypeChange);
  $('tx-form').addEventListener('submit', onAddTransaction);
  $('budget-form').addEventListener('submit', onSaveBudget);
  $('month-filter').addEventListener('change', refresh);
  refresh();
}

init();
