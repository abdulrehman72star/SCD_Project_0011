import { createTransaction } from '../models/Transaction.js';

function defaultIdGenerator() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Business logic for adding, removing and listing transactions. */
export class TransactionService {
  #repository;
  #generateId;

  constructor(repository, generateId = defaultIdGenerator) {
    this.#repository = repository;
    this.#generateId = generateId;
  }

  /** @throws {ValidationError} when the input breaks a business rule */
  add(input) {
    const transaction = createTransaction(input, this.#generateId());
    this.#repository.add(transaction);
    return transaction;
  }

  remove(id) {
    return this.#repository.remove(id);
  }

  /**
   * @param {{type?:string, month?:string}} [filters] month format: YYYY-MM
   * @returns newest first
   */
  list({ type, month } = {}) {
    return this.#repository
      .getAll()
      .filter((t) => !type || t.type === type)
      .filter((t) => !month || t.date.startsWith(month))
      .sort((a, b) => b.date.localeCompare(a.date));
  }
}
