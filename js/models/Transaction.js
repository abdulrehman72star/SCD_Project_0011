import { CATEGORIES, TYPES, MAX_DESCRIPTION_LENGTH } from '../config/constants.js';
import { round2 } from '../utils/money.js';

/** Thrown when user input does not satisfy the business rules. */
export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/**
 * Validates raw input and returns an immutable Transaction.
 * @param {{type:string, amount:number|string, category:string, description?:string, date:string}} input
 * @param {string} id unique identifier supplied by the caller
 * @returns {Readonly<{id:string,type:string,amount:number,category:string,description:string,date:string}>}
 * @throws {ValidationError}
 */
export function createTransaction(input, id) {
  const { type, category, date } = input;
  const amount = Number(input.amount);
  const description = String(input.description ?? '').trim();

  if (!Object.values(TYPES).includes(type)) {
    throw new ValidationError('Type must be income or expense.');
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ValidationError('Amount must be a number greater than zero.');
  }
  if (!CATEGORIES[type].includes(category)) {
    throw new ValidationError(`"${category}" is not a valid ${type} category.`);
  }
  if (!isRealDate(date)) {
    throw new ValidationError('Date must be a valid date (YYYY-MM-DD).');
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new ValidationError(`Description must be at most ${MAX_DESCRIPTION_LENGTH} characters.`);
  }

  return Object.freeze({ id, type, amount: round2(amount), category, description, date });
}
