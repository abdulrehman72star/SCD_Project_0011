import { STORAGE_KEYS } from '../config/constants.js';

/**
 * Persists transactions in a Storage-like object (localStorage in the browser,
 * an in-memory fake in tests). Knows nothing about business rules.
 */
export class TransactionRepository {
  #storage;
  #key;

  constructor(storage, key = STORAGE_KEYS.transactions) {
    this.#storage = storage;
    this.#key = key;
  }

  getAll() {
    try {
      const parsed = JSON.parse(this.#storage.getItem(this.#key) ?? '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return []; // corrupted data is treated as empty instead of crashing the app
    }
  }

  add(transaction) {
    this.#save([...this.getAll(), transaction]);
  }

  /** @returns {boolean} true if a transaction was removed */
  remove(id) {
    const all = this.getAll();
    const remaining = all.filter((t) => t.id !== id);
    this.#save(remaining);
    return remaining.length !== all.length;
  }

  #save(list) {
    this.#storage.setItem(this.#key, JSON.stringify(list));
  }
}
