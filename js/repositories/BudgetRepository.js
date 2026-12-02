import { STORAGE_KEYS } from '../config/constants.js';

/** Persists the single monthly budget limit. */
export class BudgetRepository {
  #storage;
  #key;

  constructor(storage, key = STORAGE_KEYS.budget) {
    this.#storage = storage;
    this.#key = key;
  }

  /** @returns {number} the saved limit, or 0 when none is set */
  getLimit() {
    const value = Number(this.#storage.getItem(this.#key));
    return Number.isFinite(value) && value > 0 ? value : 0;
  }

  setLimit(limit) {
    this.#storage.setItem(this.#key, String(limit));
  }
}
