import { BUDGET_WARNING_RATIO } from '../config/constants.js';
import { ValidationError } from '../models/Transaction.js';
import { round2 } from '../utils/money.js';

/** Business logic for the monthly budget limit. */
export class BudgetService {
  #repository;

  constructor(repository) {
    this.#repository = repository;
  }

  getLimit() {
    return this.#repository.getLimit();
  }

  /** @throws {ValidationError} */
  setLimit(value) {
    const limit = Number(value);
    if (!Number.isFinite(limit) || limit <= 0) {
      throw new ValidationError('Budget must be a number greater than zero.');
    }
    this.#repository.setLimit(round2(limit));
  }

  /**
   * @param {number} spent expenses for the period being checked
   * @returns {{limit:number, spent:number, remaining:number, state:'none'|'ok'|'warning'|'over'}}
   */
  status(spent) {
    const limit = this.#repository.getLimit();
    if (limit === 0) return { limit, spent, remaining: 0, state: 'none' };

    let state = 'ok';
    if (spent > limit) state = 'over';
    else if (spent >= limit * BUDGET_WARNING_RATIO) state = 'warning';

    return { limit, spent, remaining: round2(limit - spent), state };
  }
}
