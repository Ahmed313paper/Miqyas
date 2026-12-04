import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSheetFit,
  computeSimultaneousScaleMatrix,
  convertAreaScale,
  convertLinearScale,
  convertScaleToScale,
} from './scaleEngine';

test('Linear real-to-drawing and drawing-to-real conversions', () => {
  assert.equal(convertLinearScale(10, 'm', 100, 'real-to-drawing', 'cm'), 10);
  assert.equal(convertLinearScale(10, 'm', 100, 'real-to-drawing', 'mm'), 100);
  assert.equal(convertLinearScale(5, 'cm', 50, 'drawing-to-real', 'm'), 2.5);
});

test('Simultaneous scale matrix computes 1:20..1:500', () => {
  const matrix = computeSimultaneousScaleMatrix(10, 'm', 'cm');
  assert.equal(matrix.length, 5);
  assert.equal(matrix.find((m) => m.scale === 20)?.value, 50);
  assert.equal(matrix.find((m) => m.scale === 100)?.value, 10);
  assert.equal(matrix.find((m) => m.scale === 500)?.value, 2);
});

test('Scale-to-Scale direct conversion', () => {
  const res = convertScaleToScale(10, 'cm', 100, 50);
  assert.equal(res.realMeters, 10);
  assert.equal(res.targetLength, 20);
});

test('Area scale uses squared scale ratio 1:S^2', () => {
  const paperCm2 = convertAreaScale(100, 'm2', 100, 'real-to-drawing', 'cm2');
  assert.equal(paperCm2, 100);
  const backSqM = convertAreaScale(25, 'cm2', 200, 'drawing-to-real', 'm2');
  assert.equal(backSqM, 100);
});

test('Sheet Fit Advisor recommends largest architectural scale for A3', () => {
  // Printable A3 with 15mm margin: (420-30)=390mm x (297-30)=267mm -> 39cm x 26.7cm
  const fit100 = computeSheetFit(20, 30, 'A3', 'auto', 15);
  assert.equal(fit100.fits, true);
  assert.equal(fit100.recommendedScale, 100);

  const fit200 = computeSheetFit(35, 50, 'A3', 'landscape', 15);
  assert.equal(fit200.fits, true);
  assert.equal(fit200.recommendedScale, 200);
});
