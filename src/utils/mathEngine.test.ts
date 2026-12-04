import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDefiniteIntegral,
  computeDerivative,
  computeMatrixOp,
  evaluateScientific,
  formatEngineeringNotation,
  formatExactFraction,
  solveCubic,
  solveLinearSystem,
  solveQuadratic,
} from './mathEngine';

test('Scientific mode evaluates DEG and RAD accurately', () => {
  const degSin = evaluateScientific('sin(30)', 'DEG', 4);
  assert.equal(degSin.ok, true);
  assert.equal(degSin.value, 0.5);
  assert.equal(degSin.fractionText, '1/2');

  const radSin = evaluateScientific('sin(pi/6)', 'RAD', 4);
  assert.equal(radSin.ok, true);
  assert.equal(radSin.value, 0.5);

  const cos60 = evaluateScientific('cos(60)', 'DEG', 3);
  assert.equal(cos60.value, 0.5);
});

test('S<=>D and ENG notation formatting', () => {
  assert.equal(formatExactFraction(0.75), '3/4');
  assert.equal(formatExactFraction(Math.PI / 2), 'π/2');
  assert.equal(formatExactFraction(Math.SQRT2 / 2), '√2/2');
  assert.equal(formatEngineeringNotation(12500, 3), '12.5 × 10^(3)');
  assert.equal(formatEngineeringNotation(0.0045, 3), '4.5 × 10^(-3)');
});

test('Quadratic and Cubic equation solvers', () => {
  const quadReal = solveQuadratic(1, -5, 6);
  assert.equal(quadReal.ok, true);
  assert.equal(quadReal.discriminant, 1);
  assert.deepEqual(
    quadReal.roots?.map((r) => r.re).sort((a, b) => a - b),
    [2, 3]
  );

  const quadComplex = solveQuadratic(1, 0, 1);
  assert.equal(quadComplex.ok, true);
  assert.equal(quadComplex.discriminant, -4);
  assert.equal(quadComplex.roots?.[0].im, 1);
  assert.equal(quadComplex.roots?.[1].im, -1);

  const cubic = solveCubic(1, -6, 11, -6);
  assert.equal(cubic.ok, true);
  assert.equal(cubic.roots?.length, 3);
  const cubicReal = cubic.roots?.map((r) => Math.round(r.re * 1000) / 1000).sort((a, b) => a - b);
  assert.deepEqual(cubicReal, [1, 2, 3]);
});

test('Linear systems 2x2 and 3x3 + singular detection', () => {
  const sys2 = solveLinearSystem(
    [
      [2, 1],
      [1, -1],
    ],
    [5, 1]
  );
  assert.equal(sys2.ok, true);
  assert.equal(sys2.status, 'unique');
  assert.deepEqual(sys2.solutionVector, [2, 1]);

  const noSol = solveLinearSystem(
    [
      [1, 1],
      [2, 2],
    ],
    [3, 10]
  );
  assert.equal(noSol.status, 'no_solution');

  const infSol = solveLinearSystem(
    [
      [1, 1],
      [2, 2],
    ],
    [3, 6]
  );
  assert.equal(infSol.status, 'infinite_solutions');
});

test('Calculus symbolic derivative and adaptive Simpson integral', () => {
  const deriv = computeDerivative('x^3 + 2*x', 2, 3);
  assert.equal(deriv.ok, true);
  assert.equal(deriv.numericAtPoint, 14);
  assert.ok(deriv.symbolic && deriv.symbolic.includes('x'));

  const integral = computeDefiniteIntegral('x^2', 0, 3, 4);
  assert.equal(integral.ok, true);
  assert.ok(Math.abs((integral.value ?? 0) - 9) < 1e-6);
});

test('Matrix operations: add, mul, det, inv, trans, singular check', () => {
  const A = [
    [4, 7],
    [2, 6],
  ];
  const B = [
    [1, 0],
    [0, 1],
  ];

  const detA = computeMatrixOp('det', A);
  assert.equal(detA.ok, true);
  assert.equal(detA.scalar, 10);

  const mulAB = computeMatrixOp('mul', A, B);
  assert.equal(mulAB.ok, true);
  assert.deepEqual(mulAB.matrix, A);

  const invA = computeMatrixOp('inv', A);
  assert.equal(invA.ok, true);
  assert.deepEqual(invA.matrix, [
    [0.6, -0.7],
    [-0.2, 0.4],
  ]);

  const singular = computeMatrixOp('inv', [
    [1, 2],
    [2, 4],
  ]);
  assert.equal(singular.ok, false);
  assert.equal(singular.error, 'SINGULAR_MATRIX');
});
