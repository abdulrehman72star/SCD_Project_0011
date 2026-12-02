import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TransactionRepository } from '../js/repositories/TransactionRepository.js';
import { TransactionService } from '../js/services/TransactionService.js';
import { ValidationError } from '../js/models/Transaction.js';
import { MemoryStorage, validInput } from './helpers.js';

function makeService() {
  let n = 0;
  const storage = new MemoryStorage();
  const service = new TransactionService(new TransactionRepository(storage), () => `id-${++n}`);
  return { service, storage };
}

test('add stores a transaction that list returns', () => {
  const { service } = makeService();
  service.add(validInput());
  assert.equal(service.list().length, 1);
});

test('invalid input is rejected and nothing is stored', () => {
  const { service } = makeService();
  assert.throws(() => service.add(validInput({ amount: -1 })), ValidationError);
  assert.equal(service.list().length, 0);
});

test('list sorts newest first and filters by month and type', () => {
  const { service } = makeService();
  service.add(validInput({ date: '2026-10-01' }));
  service.add(validInput({ date: '2026-11-20' }));
  service.add(validInput({ type: 'income', category: 'Allowance', date: '2026-11-02' }));

  assert.deepEqual(service.list().map((t) => t.date), ['2026-11-20', '2026-11-02', '2026-10-01']);
  assert.equal(service.list({ month: '2026-11' }).length, 2);
  assert.equal(service.list({ type: 'income' }).length, 1);
});

test('remove deletes by id and reports whether anything was removed', () => {
  const { service } = makeService();
  const { id } = service.add(validInput());
  assert.equal(service.remove(id), true);
  assert.equal(service.remove(id), false);
  assert.equal(service.list().length, 0);
});

test('corrupted storage is treated as empty', () => {
  const { service, storage } = makeService();
  storage.setItem('spendwise.transactions', '{not json');
  assert.deepEqual(service.list(), []);
});
