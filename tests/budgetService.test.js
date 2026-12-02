import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BudgetRepository } from '../js/repositories/BudgetRepository.js';
import { BudgetService } from '../js/services/BudgetService.js';
import { ValidationError } from '../js/models/Transaction.js';
import { MemoryStorage } from './helpers.js';

const makeService = () => new BudgetService(new BudgetRepository(new MemoryStorage()));

test('status is "none" when no budget is set', () => {
  assert.equal(makeService().status(500).state, 'none');
});

test('status moves through ok, warning and over', () => {
  const service = makeService();
  service.setLimit(1000);
  assert.equal(service.status(500).state, 'ok');
  assert.equal(service.status(800).state, 'warning');
  assert.equal(service.status(1000).state, 'warning');
  assert.equal(service.status(1000.01).state, 'over');
  assert.equal(service.status(250).remaining, 750);
});

test('setLimit rejects invalid values', () => {
  const service = makeService();
  for (const bad of [0, -10, 'abc', '']) {
    assert.throws(() => service.setLimit(bad), ValidationError);
  }
});
