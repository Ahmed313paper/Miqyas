import test from 'node:test';
import assert from 'node:assert/strict';
import { solveObliqueTriangle, solveRightTriangle } from './triangleEngine.ts';

test('Right triangle solver handles 3-4-5 Pythagoras cases accurately', () => {
  const ab = solveRightTriangle('ab', { a: 3, b: 4 });
  assert.equal(ab.valid, true);
  assert.equal(ab.c, 5);
  assert.equal(ab.area, 6);
  assert.equal(ab.perimeter, 12);
  assert.equal(ab.slopePct, 75);

  const ac = solveRightTriangle('ac', { a: 3, c: 5 });
  assert.equal(ac.valid, true);
  assert.equal(ac.b, 4);

  const invalid = solveRightTriangle('ac', { a: 6, c: 5 });
  assert.equal(invalid.valid, false);
});

test('Oblique triangle solver handles SSS, SAS, ASA, AAS and validates geometry', () => {
  const sss = solveObliqueTriangle('sss', { a: 7, b: 8, c: 9 });
  assert.equal(sss.valid, true);
  assert.ok(Math.abs(sss.angleA + sss.angleB + sss.angleC - 180) < 1e-4);

  const sas = solveObliqueTriangle('sas', { a: 5, b: 7, C: 60 });
  assert.equal(sas.valid, true);
  assert.ok(Math.abs(sas.c - Math.sqrt(25 + 49 - 35)) < 1e-5);

  const asa = solveObliqueTriangle('asa', { A: 50, B: 60, c: 10 });
  assert.equal(asa.valid, true);
  assert.equal(asa.angleC, 70);

  const badAngles = solveObliqueTriangle('asa', { A: 100, B: 90, c: 10 });
  assert.equal(badAngles.valid, false);
});
