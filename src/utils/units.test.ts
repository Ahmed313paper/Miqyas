import test from 'node:test';
import assert from 'node:assert/strict';
import { convertUnitValue, UNIT_CATEGORIES } from './units';

test('All 11 unit categories exist', () => {
  assert.equal(UNIT_CATEGORIES.length, 11);
});

test('Iraqi Donum (2500 m2) and area conversions', () => {
  const m2 = convertUnitValue('area', 'donum_iq', 'm2', 1);
  assert.equal(m2, 2500);

  const ha = convertUnitValue('area', 'donum_iq', 'ha', 4);
  assert.equal(ha, 1);
});

test('Force and Pressure conversions (MPa, kPa, bar, kN, N)', () => {
  assert.equal(convertUnitValue('force_pressure', 'mpa', 'kpa', 1), 1000);
  assert.equal(convertUnitValue('force_pressure', 'mpa', 'bar', 1), 10);
  assert.equal(convertUnitValue('force_pressure', 'kn', 'n', 5), 5000);
});

test('Temperature affine conversions', () => {
  assert.equal(convertUnitValue('temperature', 'c', 'f', 100), 212);
  assert.equal(convertUnitValue('temperature', 'c', 'k', 0), 273.15);
  assert.equal(convertUnitValue('temperature', 'f', 'c', 32), 0);
});

test('Angles and Digital Data conversions', () => {
  const rad = convertUnitValue('angle', 'deg', 'rad', 180);
  assert.ok(Math.abs(rad - Math.PI) < 1e-10);
  assert.equal(convertUnitValue('data', 'gb', 'mb', 1), 1024);
});
