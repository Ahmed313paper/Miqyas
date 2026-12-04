import test from 'node:test';
import assert from 'node:assert/strict';
import { solveIrregularQuad, solveShape2D, solveSolid3D } from './geometryEngine.ts';

test('2D shapes compute area and perimeter accurately', () => {
  const rect = solveShape2D('rectangle', { a: 5, b: 3 });
  assert.equal(rect.valid, true);
  assert.equal(rect.area, 15);
  assert.equal(rect.perimeter, 16);

  const tri = solveShape2D('triangle-sss', { a: 3, b: 4, c: 5 });
  assert.equal(tri.valid, true);
  assert.equal(tri.area, 6);
  assert.equal(tri.perimeter, 12);

  const invalidTri = solveShape2D('triangle-sss', { a: 1, b: 2, c: 10 });
  assert.equal(invalidTri.valid, false);

  const hex = solveShape2D('polygon', { n: 6, s: 2 });
  assert.equal(hex.valid, true);
  assert.equal(hex.perimeter, 12);
  assert.ok(Math.abs(hex.area - 10.3923048) < 1e-4);
});

test('Irregular 4-sided plot uses triangulation and converts to Iraqi Donum (2500 m2)', () => {
  // 50 x 50 square split along diagonal sqrt(5000) -> area = 2500 m2 = 1 Donum
  const diag = Math.sqrt(50 * 50 + 50 * 50);
  const res = solveIrregularQuad(50, 50, 50, 50, diag);
  assert.equal(res.valid, true);
  assert.ok(Math.abs(res.totalAreaM2 - 2500) < 1e-4);
  assert.ok(Math.abs(res.donum - 1) < 1e-5);
  assert.equal(res.perimeter, 200);

  const invalid = solveIrregularQuad(10, 10, 10, 10, 25);
  assert.equal(invalid.valid, false);
});

test('3D solids compute volume, lateral area, and total surface area', () => {
  const cyl = solveSolid3D('cylinder', { r: 2, h: 5 });
  assert.equal(cyl.valid, true);
  assert.ok(Math.abs(cyl.volume - Math.PI * 20) < 1e-6);
  assert.ok(Math.abs(cyl.lateralArea - 2 * Math.PI * 10) < 1e-6);

  const pyr = solveSolid3D('pyramid', { a: 6, h: 4 });
  assert.equal(pyr.valid, true);
  assert.equal(pyr.volume, 48);
  // slant = sqrt(3^2 + 4^2) = 5 -> lateral = 2 * 6 * 5 = 60, total = 36 + 60 = 96
  assert.equal(pyr.lateralArea, 60);
  assert.equal(pyr.totalSurfaceArea, 96);
});
