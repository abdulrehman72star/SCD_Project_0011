/** Minimal in-memory stand-in for window.localStorage. */
export class MemoryStorage {
  #data = new Map();
  getItem(key) {
    return this.#data.has(key) ? this.#data.get(key) : null;
  }
  setItem(key, value) {
    this.#data.set(key, String(value));
  }
}

export const validInput = (overrides = {}) => ({
  type: 'expense',
  amount: 250,
  category: 'Food',
  description: 'Lunch',
  date: '2026-11-15',
  ...overrides,
});
