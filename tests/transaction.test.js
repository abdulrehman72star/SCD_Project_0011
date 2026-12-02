import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTransaction, ValidationError } from '../js/models/Transaction.js';
import { validInput } from './helpers.js';

test('creates a valid transaction and rounds the amount to 2 decimals', () => {
  const t = createTransaction(validInput({ amount: '10.456' }), 'id-1');
  assert.equal(t.id, 'id-1');
  assert.equal(t.amount, 10.46);
});

test('trims the description', () => {
  assert.equal(createTransaction(validInput({ description: '  Tea  ' }), 'x').description, 'Tea');
});

test('rejects invalid input', () => {
  const bad = [
    validInput({ type: 'gift' }),
    validInput({ amount: 0 }),
    validInput({ amount: -5 }),
    validInput({ amount: 'abc' }),
    validInput({ category: 'Salary' }), // income category used on an expense
    validInput({ date: '2026-02-31' }),
    validInput({ date: '15-11-2026' }),
    validInput({ description: 'x'.repeat(81) }),
  ];
  for (const input of bad) {
    assert.throws(() => createTransaction(input, 'x'), ValidationError);
  }
});

test('returned transaction is immutable', () => {
  const t = createTransaction(validInput(), 'x');
  assert.throws(() => {
    'use strict';
    t.amount = 1;
  }, TypeError);
});
