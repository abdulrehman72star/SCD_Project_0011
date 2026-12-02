/** Application-wide constants. Change CURRENCY here to switch the display currency. */
export const CURRENCY = 'PKR';
export const LOCALE = 'en-PK';

export const TYPES = Object.freeze({
  INCOME: 'income',
  EXPENSE: 'expense',
});

export const CATEGORIES = Object.freeze({
  [TYPES.EXPENSE]: Object.freeze([
    'Food', 'Transport', 'Education', 'Rent', 'Utilities', 'Entertainment', 'Health', 'Other',
  ]),
  [TYPES.INCOME]: Object.freeze(['Allowance', 'Salary', 'Scholarship', 'Other']),
});

export const STORAGE_KEYS = Object.freeze({
  transactions: 'spendwise.transactions',
  budget: 'spendwise.budget',
});

export const MAX_DESCRIPTION_LENGTH = 80;
/** Fraction of the budget at which the user is warned. */
export const BUDGET_WARNING_RATIO = 0.8;
