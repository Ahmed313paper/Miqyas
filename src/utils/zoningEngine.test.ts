import test from 'node:test';
import assert from 'node:assert/strict';
import { solveBCR, solveSetbacks, solveSpaceZones } from './zoningEngine.ts';

test('BCR direct and reverse modes calculate built/void, GFA, and FAR', () => {
  const direct = solveBCR({
    mode: 'direct',
    landAreaM2: 400,
    targetPct: 60,
    builtAreaInputM2: 0,
    floors: 2,
  });
  assert.equal(direct.builtAreaM2, 240);
  assert.equal(direct.voidAreaM2, 160);
  assert.equal(direct.gfaM2, 480);
  assert.equal(direct.far, 1.2);

  const reverse = solveBCR({
    mode: 'reverse',
    landAreaM2: 500,
    targetPct: 0,
    builtAreaInputM2: 250,
    floors: 3,
  });
  assert.equal(reverse.builtPct, 50);
  assert.equal(reverse.voidPct, 50);
  assert.equal(reverse.gfaM2, 750);
  assert.equal(reverse.far, 1.5);
});

test('Setbacks solver calculates net dimensions and catches excessive setbacks', () => {
  const ok = solveSetbacks({
    plotWidthM: 20,
    plotDepthM: 25,
    frontM: 4,
    rearM: 2,
    rightM: 2,
    leftM: 2,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.netWidthM, 16);
  assert.equal(ok.netDepthM, 19);
  assert.equal(ok.netBuildableAreaM2, 304);
  assert.equal(ok.setbackVoidAreaM2, 196);

  const bad = solveSetbacks({
    plotWidthM: 10,
    plotDepthM: 10,
    frontM: 6,
    rearM: 5,
    rightM: 1,
    leftM: 1,
  });
  assert.equal(bad.valid, false);
});

test('Space zone allocator computes zone areas and validates 100% total', () => {
  const perfect = solveSpaceZones(200, [
    { id: '1', name: 'Main', pct: 60 },
    { id: '2', name: 'Circ', pct: 40 },
  ]);
  assert.equal(perfect.status, 'perfect');
  assert.equal(perfect.zones[0].areaM2, 120);

  const over = solveSpaceZones(200, [
    { id: '1', name: 'Main', pct: 70 },
    { id: '2', name: 'Circ', pct: 40 },
  ]);
  assert.equal(over.status, 'over');
  assert.equal(over.remainingPct, -10);
});
