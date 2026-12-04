import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDigits, normalizeNumericInput } from './numeralNormalize';

test('normalizeDigits converts Arabic-Indic and Persian numerals cleanly', () => {
  assert.equal(normalizeDigits('١٢٣٤٥٦٧٨٩٠'), '1234567890');
  assert.equal(normalizeDigits('۱۲۳۴۵۶۷۸۹۰'), '1234567890');
  assert.equal(normalizeDigits('١٢٫٥٠'), '12.50');
  assert.equal(normalizeDigits('−٤٫٢'), '-4.2');
});

test('normalizeNumericInput preserves empty string, minus sign, decimals, and strips non-numeric noise', () => {
  assert.equal(normalizeNumericInput(''), '');
  assert.equal(normalizeNumericInput('-'), '-');
  assert.equal(normalizeNumericInput('-12.75'), '-12.75');
  assert.equal(normalizeNumericInput('−٣٫١٤'), '-3.14');
  assert.equal(normalizeNumericInput('42abc.5'), '42.5');
});
