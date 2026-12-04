import test from 'node:test';
import assert from 'node:assert/strict';
import { computePresetParameters, solveRamp, solveStaircase } from './stairsRampsEngine.ts';

test('Stair presets produce expected riser ranges for 3.40m floor height', () => {
  const comfort = computePresetParameters(3.4, 'comfort');
  const standard = computePresetParameters(3.4, 'standard');
  const compact = computePresetParameters(3.4, 'compact');

  const solComfort = solveStaircase({
    floorHeightM: 3.4,
    layout: 'straight',
    slabThicknessCm: 20,
    landingWidthCm: 120,
    ...comfort,
  });
  const solStandard = solveStaircase({
    floorHeightM: 3.4,
    layout: 'straight',
    slabThicknessCm: 20,
    landingWidthCm: 120,
    ...standard,
  });
  const solCompact = solveStaircase({
    floorHeightM: 3.4,
    layout: 'straight',
    slabThicknessCm: 20,
    landingWidthCm: 120,
    ...compact,
  });

  assert.ok(solComfort.riserCm >= 15.0 && solComfort.riserCm <= 15.8);
  assert.ok(solStandard.riserCm >= 16.0 && solStandard.riserCm <= 17.0);
  assert.ok(solCompact.riserCm >= 17.2 && solCompact.riserCm <= 18.0);
  assert.equal(solStandard.blondelStatus, 'ideal');
});

test('Blondel comfort rule classifies ideal, acceptable, and uncomfortable ranges', () => {
  const ideal = solveStaircase({
    floorHeightM: 3.2,
    layout: 'straight',
    slabThicknessCm: 20,
    landingWidthCm: 120,
    risersCount: 20,
    treadCm: 30,
  }); // R=16, T=30 -> 62
  assert.equal(ideal.blondelCm, 62);
  assert.equal(ideal.blondelStatus, 'ideal');

  const acceptable = solveStaircase({
    floorHeightM: 3.2,
    layout: 'straight',
    slabThicknessCm: 20,
    landingWidthCm: 120,
    risersCount: 20,
    treadCm: 33,
  }); // 32 + 33 = 65
  assert.equal(acceptable.blondelStatus, 'acceptable');

  const bad = solveStaircase({
    floorHeightM: 3.2,
    layout: 'straight',
    slabThicknessCm: 20,
    landingWidthCm: 120,
    risersCount: 16,
    treadCm: 30,
  }); // R=20 -> 40+30 = 70
  assert.equal(bad.blondelStatus, 'uncomfortable');
});

test('Ceiling opening and L/U staircase layouts compute geometrically valid runs', () => {
  const straight = solveStaircase({
    floorHeightM: 3.4,
    layout: 'straight',
    slabThicknessCm: 20,
    landingWidthCm: 120,
    risersCount: 20,
    treadCm: 30,
  });
  // R=17cm, T=30cm, treads=19 -> totalRun = 5.70m; opening = (210+20)*30/17 = 405.88cm
  assert.equal(straight.treadsCount, 19);
  assert.equal(straight.totalRunM, 5.7);
  assert.ok(straight.minCeilingOpeningM > 4.0 && straight.minCeilingOpeningM < 4.15);

  const uShape = solveStaircase({
    floorHeightM: 3.4,
    layout: 'U',
    slabThicknessCm: 20,
    landingWidthCm: 120,
    risersCount: 20,
    treadCm: 30,
  });
  // 10 + 10 risers -> 9 treads each flight = 270cm + 120cm landing = 3.90m footprint
  assert.equal(uShape.flight1Risers, 10);
  assert.equal(uShape.flight2Risers, 10);
  assert.equal(uShape.totalRunM, 3.9);
});

test('Ramp solver calculates horizontal run, hypotenuse, angle, and >9.0m 1:12 notice', () => {
  const longWheelchair = solveRamp({
    verticalRiseM: 0.9,
    mode: 'ratio',
    ratioX: 12,
    gradePercent: 8.33,
  });
  assert.equal(longWheelchair.horizontalRunM, 10.8);
  assert.ok(longWheelchair.inclinedLengthM > 10.8);
  assert.ok(longWheelchair.angleDeg > 4.7 && longWheelchair.angleDeg < 4.8);
  assert.equal(longWheelchair.needsRestLanding, true);

  const shortWheelchair = solveRamp({
    verticalRiseM: 0.5,
    mode: 'ratio',
    ratioX: 12,
    gradePercent: 8.33,
  });
  assert.equal(shortWheelchair.horizontalRunM, 6);
  assert.equal(shortWheelchair.needsRestLanding, false);

  const roofSlope = solveRamp({
    verticalRiseM: 0.2,
    mode: 'percent',
    ratioX: 50,
    gradePercent: 2,
  });
  assert.equal(roofSlope.horizontalRunM, 10);
  assert.equal(roofSlope.ratioX, 50);
});
