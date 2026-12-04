import { cleanFloat } from './mathEngine';

export type RightTriangleCase = 'ab' | 'ac' | 'a-alpha' | 'c-alpha';
export type ObliqueTriangleCase = 'sss' | 'sas' | 'asa' | 'aas';

export interface TriangleSolution {
  valid: boolean;
  a: number;
  b: number;
  c: number;
  angleA: number;
  angleB: number;
  angleC: number;
  area: number;
  perimeter: number;
  slopePct: number;
  altitudeHc: number;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function solveRightTriangle(
  mode: RightTriangleCase,
  v: { a?: number; b?: number; c?: number; alpha?: number }
): TriangleSolution {
  const invalid: TriangleSolution = {
    valid: false,
    a: NaN,
    b: NaN,
    c: NaN,
    angleA: NaN,
    angleB: NaN,
    angleC: 90,
    area: NaN,
    perimeter: NaN,
    slopePct: NaN,
    altitudeHc: NaN,
  };

  let a = v.a ?? 0;
  let b = v.b ?? 0;
  let c = v.c ?? 0;
  let alpha = v.alpha ?? 0;

  if (mode === 'ab') {
    if (a <= 0 || b <= 0) return invalid;
    c = Math.hypot(a, b);
    alpha = Math.atan2(a, b) * RAD_TO_DEG;
  } else if (mode === 'ac') {
    if (a <= 0 || c <= 0 || a >= c) return invalid;
    b = Math.sqrt(c * c - a * a);
    alpha = Math.asin(a / c) * RAD_TO_DEG;
  } else if (mode === 'a-alpha') {
    if (a <= 0 || alpha <= 0 || alpha >= 90) return invalid;
    const rad = alpha * DEG_TO_RAD;
    b = a / Math.tan(rad);
    c = a / Math.sin(rad);
  } else {
    // c-alpha
    if (c <= 0 || alpha <= 0 || alpha >= 90) return invalid;
    const rad = alpha * DEG_TO_RAD;
    a = c * Math.sin(rad);
    b = c * Math.cos(rad);
  }

  const beta = 90 - alpha;
  const area = 0.5 * a * b;
  const perimeter = a + b + c;
  const slopePct = (a / b) * 100;
  const altitudeHc = (a * b) / c;

  return {
    valid: true,
    a: cleanFloat(a),
    b: cleanFloat(b),
    c: cleanFloat(c),
    angleA: cleanFloat(alpha),
    angleB: cleanFloat(beta),
    angleC: 90,
    area: cleanFloat(area),
    perimeter: cleanFloat(perimeter),
    slopePct: cleanFloat(slopePct),
    altitudeHc: cleanFloat(altitudeHc),
  };
}

export function solveObliqueTriangle(
  mode: ObliqueTriangleCase,
  v: { a?: number; b?: number; c?: number; A?: number; B?: number; C?: number }
): TriangleSolution {
  const invalid: TriangleSolution = {
    valid: false,
    a: NaN,
    b: NaN,
    c: NaN,
    angleA: NaN,
    angleB: NaN,
    angleC: NaN,
    area: NaN,
    perimeter: NaN,
    slopePct: NaN,
    altitudeHc: NaN,
  };

  let a = v.a ?? 0;
  let b = v.b ?? 0;
  let c = v.c ?? 0;
  let A = v.A ?? 0;
  let B = v.B ?? 0;
  let C = v.C ?? 0;

  if (mode === 'sss') {
    if (a <= 0 || b <= 0 || c <= 0) return invalid;
    if (a + b <= c || a + c <= b || b + c <= a) return invalid;
    A = Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)))) * RAD_TO_DEG;
    B = Math.acos(Math.max(-1, Math.min(1, (a * a + c * c - b * b) / (2 * a * c)))) * RAD_TO_DEG;
    C = 180 - A - B;
  } else if (mode === 'sas') {
    // a, b, and included angle C
    if (a <= 0 || b <= 0 || C <= 0 || C >= 180) return invalid;
    const radC = C * DEG_TO_RAD;
    c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(radC));
    if (c <= 0) return invalid;
    A = Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)))) * RAD_TO_DEG;
    B = 180 - A - C;
  } else if (mode === 'asa') {
    // A, B, and included side c
    if (c <= 0 || A <= 0 || B <= 0 || A + B >= 180) return invalid;
    C = 180 - A - B;
    const sinC = Math.sin(C * DEG_TO_RAD);
    a = (c * Math.sin(A * DEG_TO_RAD)) / sinC;
    b = (c * Math.sin(B * DEG_TO_RAD)) / sinC;
  } else {
    // aas: A, B, and side a (non-included)
    if (a <= 0 || A <= 0 || B <= 0 || A + B >= 180) return invalid;
    C = 180 - A - B;
    const sinA = Math.sin(A * DEG_TO_RAD);
    b = (a * Math.sin(B * DEG_TO_RAD)) / sinA;
    c = (a * Math.sin(C * DEG_TO_RAD)) / sinA;
  }

  const s = (a + b + c) / 2;
  const inside = s * (s - a) * (s - b) * (s - c);
  if (inside <= 0) return invalid;
  const area = Math.sqrt(inside);
  const perimeter = a + b + c;
  const altitudeHc = (2 * area) / c;
  const slopePct = Math.tan(Math.min(A, 89.9) * DEG_TO_RAD) * 100;

  return {
    valid: true,
    a: cleanFloat(a),
    b: cleanFloat(b),
    c: cleanFloat(c),
    angleA: cleanFloat(A),
    angleB: cleanFloat(B),
    angleC: cleanFloat(C),
    area: cleanFloat(area),
    perimeter: cleanFloat(perimeter),
    slopePct: cleanFloat(slopePct),
    altitudeHc: cleanFloat(altitudeHc),
  };
}
