import test from 'node:test';
import assert from 'node:assert/strict';
import { PREMIUM_MALE_VOICES } from './speechEngine';

test('PREMIUM_MALE_VOICES contains 7 diverse premium male voices', () => {
  assert.equal(PREMIUM_MALE_VOICES.length, 7);
  const ids = new Set(PREMIUM_MALE_VOICES.map((v) => v.id));
  assert.equal(ids.size, 7);
});
