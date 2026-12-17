import test from 'node:test';
import assert from 'node:assert';
import { coach } from '../play/coach.mjs';

test('warmup under four valid hits', () => {
  const res = coach({ offsets: [-100, 200, 50], faults: 0, misses: 0 });
  assert.strictEqual(res.id, 'warmup');
  assert.strictEqual(res.bias, 50);
});

test('early classification with negative bias', () => {
  const res = coach({ offsets: [-150, -140, -130, -120], faults: 0, misses: 0 });
  assert.strictEqual(res.id, 'early');
  assert.strictEqual(res.bias, -135);
});

test('late classification with positive bias', () => {
  const res = coach({ offsets: [120, 130, 140, 150], faults: 0, misses: 0 });
  assert.strictEqual(res.id, 'late');
  assert.strictEqual(res.bias, 135);
});

test('steady classification with zero bias and low errors', () => {
  const res = coach({ offsets: [-5, 0, 5, 2], faults: 0, misses: 0 });
  assert.strictEqual(res.id, 'steady');
  assert.strictEqual(res.bias, 1);
});

test('discipline classification with high faults and misses', () => {
  const res = coach({ offsets: [-2, 2, 0, 1], faults: 5, misses: 5 });
  assert.strictEqual(res.id, 'discipline');
});

test('even number of samples median calculation and invalid values filtering', () => {
  const res = coach({ offsets: [-100, 0, 100, 200, NaN, Infinity, 'bad'], faults: 0, misses: 0 });
  assert.strictEqual(res.bias, 50);
  assert.strictEqual(res.id, 'steady');
});
