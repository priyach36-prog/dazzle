#!/usr/bin/env node
import assert from 'node:assert/strict';

import { jewelryItems } from '../src/data/jewelry.js';
import { PRODUCT_BUDGET_RANGES, getProductBudgetBucket } from '../src/utils/productBudget.js';

const expectedBoundaries = [
  [{ priceValue: 49999 }, 'under-50k'],
  [{ priceValue: 50000 }, '50k-100k'],
  [{ priceValue: 100000 }, '50k-100k'],
  [{ priceValue: 100001 }, '100k-200k'],
  [{ priceValue: 200000 }, '100k-200k'],
  [{ priceValue: 200001 }, 'above-200k'],
  [{ priceValue: 0 }, 'custom-quote'],
  [{ priceValue: null }, 'custom-quote'],
  [{ priceValue: Number.NaN }, 'custom-quote'],
];

for (const [product, expected] of expectedBoundaries) {
  assert.equal(getProductBudgetBucket(product), expected, `Unexpected budget bucket for ${JSON.stringify(product)}`);
}

const rangeValues = PRODUCT_BUDGET_RANGES.map((range) => range.value);
assert.equal(new Set(rangeValues).size, rangeValues.length, 'Budget range values must be unique.');

const counts = Object.fromEntries(rangeValues.map((value) => [value, 0]));
for (const item of jewelryItems) {
  const bucket = getProductBudgetBucket(item);
  assert.ok(Object.hasOwn(counts, bucket), `Unknown budget bucket "${bucket}" for ${item.id}.`);
  counts[bucket] += 1;
}

const countedProducts = Object.values(counts).reduce((sum, count) => sum + count, 0);
assert.equal(countedProducts, jewelryItems.length, 'Every catalogue product must belong to exactly one budget range.');

console.log(`Budget filter checks passed for ${jewelryItems.length} products across ${rangeValues.length} ranges.`);
console.log(counts);
