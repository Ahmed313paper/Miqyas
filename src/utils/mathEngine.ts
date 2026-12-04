import { all, create } from 'mathjs';
import type { AngleUnit } from '../types/miqyas';

const math = create(all, {});

export interface ScientificEvalResult {
  ok: boolean;
  value?: number;
  formatted?: string;
  fractionText?: string;
  engText?: string;
  error?: string;
}

export interface ComplexNumber {
  re: number;
  im: number;
}

export interface EquationResult {
  ok: boolean;
  type: 'quadratic' | 'cubic' | 'linear2' | 'linear3';
  discriminant?: number;
  roots?: ComplexNumber[];
  solutionVector?: number[];
  status?: 'unique' | 'no_solution' | 'infinite_solutions' | 'linear_fallback';
  error?: string;
}

export interface DerivativeResult {
  ok: boolean;
  symbolic?: string;
  numericAtPoint?: number;
  formatted?: string;
  error?: string;
}

export interface IntegralResult {
  ok: boolean;
  value?: number;
  formatted?: string;
  error?: string;
}

export interface MatrixOpResult {
  ok: boolean;
  matrix?: number[][];
  scalar?: number;
  error?: string;
}

export function cleanFloat(n: number): number {
  if (!Number.isFinite(n)) return n;
  if (Math.abs(n) < 1e-12) return 0;
  const rounded = Number(n.toPrecision(14));
  return Math.abs(rounded) < 1e-12 ? 0 : rounded;
}

export function formatNumber(n: number, decimals = 3): string {
  if (!Number.isFinite(n)) return String(n);
  const cleaned = cleanFloat(n);
  if (Math.abs(cleaned) >= 1e12 || (cleaned !== 0 && Math.abs(cleaned) < 1e-9)) {
    return cleaned.toExponential(Math.min(decimals, 6));
  }
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(cleaned * factor) / factor;
  // Remove trailing zeros while honoring max decimal precision
  return Number(rounded.toFixed(decimals)).toString();
}

export function formatComplex(c: ComplexNumber, decimals = 3): string {
  const re = cleanFloat(c.re);
  const im = cleanFloat(c.im);
  if (Math.abs(im) < 1e-10) {
    return formatNumber(re, decimals);
  }
  const imAbs = formatNumber(Math.abs(im), decimals);
  const imPart = imAbs === '1' ? 'i' : `${imAbs}i`;
  if (Math.abs(re) < 1e-10) {
    return im < 0 ? `-${imPart}` : imPart;
  }
  return `${formatNumber(re, decimals)} ${im < 0 ? '−' : '+'} ${imPart}`;
}

export function formatEngineeringNotation(value: number, decimals = 3): string {
  if (!Number.isFinite(value)) return String(value);
  const cleaned = cleanFloat(value);
  if (cleaned === 0) return '0';
  const sign = cleaned < 0 ? '-' : '';
  const abs = Math.abs(cleaned);
  const exp3 = Math.floor(Math.log10(abs) / 3) * 3;
  const mantissa = abs / Math.pow(10, exp3);
  const mantissaStr = formatNumber(mantissa, decimals);
  if (exp3 === 0) return `${sign}${mantissaStr}`;
  return `${sign}${mantissaStr} × 10^(${exp3})`;
}

export function formatExactFraction(value: number): string {
  if (!Number.isFinite(value)) return String(value);
  const cleaned = cleanFloat(value);
  if (cleaned === 0) return '0';

  // Check common pi multiples first (Casio S<=>D behavior)
  const piRatio = cleaned / Math.PI;
  try {
    const fracPi = math.fraction(piRatio);
    if (fracPi.d <= 36 && Math.abs(piRatio - Number(fracPi.s * fracPi.n) / Number(fracPi.d)) < 1e-10) {
      const sign = fracPi.s < 0 ? '-' : '';
      const num = Number(fracPi.n);
      const den = Number(fracPi.d);
      if (num === 0) return '0';
      if (den === 1) return num === 1 ? `${sign}π` : `${sign}${num}π`;
      return num === 1 ? `${sign}π/${den}` : `${sign}${num}π/${den}`;
    }
  } catch {
    // Fall through
  }

  // Check common radical multiples (sqrt(2), sqrt(3))
  for (const rad of [
    { val: Math.SQRT2, sym: '√2' },
    { val: Math.sqrt(3), sym: '√3' },
  ]) {
    const ratio = cleaned / rad.val;
    try {
      const fracR = math.fraction(ratio);
      if (fracR.d <= 12 && Math.abs(ratio - Number(fracR.s * fracR.n) / Number(fracR.d)) < 1e-10) {
        const sign = fracR.s < 0 ? '-' : '';
        const num = Number(fracR.n);
        const den = Number(fracR.d);
        if (num !== 0) {
          if (den === 1) return num === 1 ? `${sign}${rad.sym}` : `${sign}${num}${rad.sym}`;
          return num === 1 ? `${sign}${rad.sym}/${den}` : `${sign}${num}${rad.sym}/${den}`;
        }
      }
    } catch {
      // Ignore
    }
  }

  try {
    const frac = math.fraction(cleaned);
    const num = Number(frac.n);
    const den = Number(frac.d);
    const sign = frac.s < 0 ? '-' : '';
    if (den === 1) return `${sign}${num}`;
    if (den <= 10000) return `${sign}${num}/${den}`;
  } catch {
    // Fallback
  }

  return formatNumber(cleaned, 6);
}

export function normalizeExpression(raw: string): string {
  let expr = raw.trim();
  // Replace display symbols with mathjs syntax
  expr = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√\(/g, 'sqrt(')
    .replace(/√(\d+(\.\d+)?|[a-zA-Z]+)/g, 'sqrt($1)')
    .replace(/∛\(/g, 'cbrt(')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');

  // Convert standalone percentages e.g. 50% -> (50/100)
  expr = expr.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

  // Implicit multiplication: 2pi -> 2*pi, 2(3) -> 2*(3), )( -> )*(, 2x -> 2*x, 2sin( -> 2*sin(
  expr = expr
    .replace(/(\d)(pi|e\b)/gi, '$1*$2')
    .replace(/(\d)\(/g, '$1*(')
    .replace(/\)\(/g, ')*(')
    .replace(/\)(\d)/g, ')*$1')
    .replace(/(pi)\(/gi, '$1*(')
    .replace(/(\d)([a-zA-Z])/g, '$1*$2');

  // Restore scientific notation like 1*e-5 -> 1e-5 or 1*e5 -> 1e5
  expr = expr.replace(/(\d)\*e([+-]?\d+)/gi, '$1e$2');

  return expr;
}

function buildScientificScope(angleUnit: AngleUnit) {
  const toRad = (x: number) => (angleUnit === 'DEG' ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (angleUnit === 'DEG' ? (x * 180) / Math.PI : x);

  return {
    sin: (x: number) => cleanFloat(Math.sin(toRad(x))),
    cos: (x: number) => cleanFloat(Math.cos(toRad(x))),
    tan: (x: number) => {
      if (angleUnit === 'DEG') {
        const mod = ((x % 180) + 180) % 180;
        if (Math.abs(mod - 90) < 1e-10) {
          throw new Error('UNDEFINED_TAN');
        }
      }
      return cleanFloat(Math.tan(toRad(x)));
    },
    asin: (x: number) => {
      if (x < -1 || x > 1) throw new Error('DOMAIN_ERROR');
      return cleanFloat(fromRad(Math.asin(x)));
    },
    acos: (x: number) => {
      if (x < -1 || x > 1) throw new Error('DOMAIN_ERROR');
      return cleanFloat(fromRad(Math.acos(x)));
    },
    atan: (x: number) => cleanFloat(fromRad(Math.atan(x))),
    sinh: (x: number) => cleanFloat(Math.sinh(x)),
    cosh: (x: number) => cleanFloat(Math.cosh(x)),
    tanh: (x: number) => cleanFloat(Math.tanh(x)),
    ln: (x: number) => {
      if (x <= 0) throw new Error('DOMAIN_ERROR');
      return Math.log(x);
    },
    log: (x: number, base?: number) => {
      if (x <= 0) throw new Error('DOMAIN_ERROR');
      if (base !== undefined) return Math.log(x) / Math.log(base);
      return Math.log10(x);
    },
    log10: (x: number) => {
      if (x <= 0) throw new Error('DOMAIN_ERROR');
      return Math.log10(x);
    },
    cbrt: (x: number) => Math.cbrt(x),
    nCr: (n: number, r: number) => math.combinations(n, r),
    nPr: (n: number, r: number) => math.permutations(n, r),
  };
}

export function evaluateScientific(
  rawExpr: string,
  angleUnit: AngleUnit = 'DEG',
  decimals = 3
): ScientificEvalResult {
  if (!rawExpr.trim()) {
    return { ok: false, error: 'EMPTY' };
  }

  try {
    const normalized = normalizeExpression(rawExpr);
    // Auto-close missing trailing parentheses for live evaluation convenience
    const openCount = (normalized.match(/\(/g) || []).length;
    const closeCount = (normalized.match(/\)/g) || []).length;
    const balanced =
      openCount > closeCount ? normalized + ')'.repeat(openCount - closeCount) : normalized;

    const scope = buildScientificScope(angleUnit);
    const compiled = math.compile(balanced);
    const rawResult = compiled.evaluate(scope);

    let numericValue: number;
    if (typeof rawResult === 'number') {
      numericValue = rawResult;
    } else if (typeof rawResult === 'bigint') {
      numericValue = Number(rawResult);
    } else if (rawResult && typeof rawResult === 'object' && 're' in rawResult) {
      const c = rawResult as { re: number; im: number };
      if (Math.abs(c.im) > 1e-10) {
        return { ok: false, error: 'COMPLEX_UNSUPPORTED_IN_SCALAR' };
      }
      numericValue = c.re;
    } else {
      numericValue = Number(rawResult);
    }

    if (!Number.isFinite(numericValue)) {
      return { ok: false, error: 'MATH_ERROR' };
    }

    const cleaned = cleanFloat(numericValue);
    return {
      ok: true,
      value: cleaned,
      formatted: formatNumber(cleaned, decimals),
      fractionText: formatExactFraction(cleaned),
      engText: formatEngineeringNotation(cleaned, decimals),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'SYNTAX_ERROR';
    return { ok: false, error: msg };
  }
}

export function solveQuadratic(a: number, b: number, c: number): EquationResult {
  if (![a, b, c].every(Number.isFinite)) {
    return { ok: false, type: 'quadratic', error: 'INVALID_INPUT' };
  }
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) {
      return {
        ok: true,
        type: 'quadratic',
        status: Math.abs(c) < 1e-12 ? 'infinite_solutions' : 'no_solution',
        roots: [],
      };
    }
    return {
      ok: true,
      type: 'quadratic',
      status: 'linear_fallback',
      roots: [{ re: cleanFloat(-c / b), im: 0 }],
    };
  }

  const disc = cleanFloat(b * b - 4 * a * c);
  if (disc >= 0) {
    const sqrtD = Math.sqrt(disc);
    const x1 = cleanFloat((-b + sqrtD) / (2 * a));
    const x2 = cleanFloat((-b - sqrtD) / (2 * a));
    return {
      ok: true,
      type: 'quadratic',
      status: 'unique',
      discriminant: disc,
      roots: disc === 0 ? [{ re: x1, im: 0 }] : [{ re: x1, im: 0 }, { re: x2, im: 0 }],
    };
  }

  const realPart = cleanFloat(-b / (2 * a));
  const imagPart = cleanFloat(Math.sqrt(-disc) / (2 * a));
  return {
    ok: true,
    type: 'quadratic',
    status: 'unique',
    discriminant: disc,
    roots: [
      { re: realPart, im: imagPart },
      { re: realPart, im: -imagPart },
    ],
  };
}

export function solveCubic(a: number, b: number, c: number, d: number): EquationResult {
  if (![a, b, c, d].every(Number.isFinite)) {
    return { ok: false, type: 'cubic', error: 'INVALID_INPUT' };
  }
  if (Math.abs(a) < 1e-12) {
    const quad = solveQuadratic(b, c, d);
    return { ...quad, type: 'cubic' };
  }

  // Normalize to x^3 + p*x^2 + q*x + r = 0
  const p = b / a;
  const q = c / a;
  const r = d / a;

  const shift = p / 3;
  // Depressed cubic t^3 + A*t + B = 0
  const A = q - (p * p) / 3;
  const B = (2 * p * p * p) / 27 - (p * q) / 3 + r;
  const disc = (B * B) / 4 + (A * A * A) / 27;

  const roots: ComplexNumber[] = [];

  if (disc > 1e-12) {
    // 1 real root, 2 complex conjugate roots
    const sqrtD = Math.sqrt(disc);
    const u = Math.cbrt(-B / 2 + sqrtD);
    const v = Math.cbrt(-B / 2 - sqrtD);
    const t1 = u + v;
    const realRoot = cleanFloat(t1 - shift);
    const complexRe = cleanFloat(-t1 / 2 - shift);
    const complexIm = cleanFloat(((u - v) * Math.sqrt(3)) / 2);
    roots.push(
      { re: realRoot, im: 0 },
      { re: complexRe, im: complexIm },
      { re: complexRe, im: -complexIm }
    );
  } else if (Math.abs(disc) <= 1e-12) {
    if (Math.abs(A) < 1e-12 && Math.abs(B) < 1e-12) {
      const root = cleanFloat(-shift);
      roots.push({ re: root, im: 0 }, { re: root, im: 0 }, { re: root, im: 0 });
    } else {
      const u = Math.cbrt(-B / 2);
      const x1 = cleanFloat(2 * u - shift);
      const x2 = cleanFloat(-u - shift);
      roots.push({ re: x1, im: 0 }, { re: x2, im: 0 }, { re: x2, im: 0 });
    }
  } else {
    // 3 distinct real roots via trigonometric method
    const rho = Math.sqrt(-(A * A * A) / 27);
    const cosPhi = Math.max(-1, Math.min(1, -B / (2 * rho)));
    const phi = Math.acos(cosPhi);
    const m = 2 * Math.sqrt(-A / 3);
    for (let k = 0; k < 3; k++) {
      const t = m * Math.cos((phi + 2 * Math.PI * k) / 3);
      roots.push({ re: cleanFloat(t - shift), im: 0 });
    }
    roots.sort((x, y) => x.re - y.re);
  }

  return {
    ok: true,
    type: 'cubic',
    status: 'unique',
    discriminant: cleanFloat(-108 * disc),
    roots,
  };
}

function matrixRank(mat: number[][]): number {
  const rows = mat.length;
  const cols = mat[0]?.length ?? 0;
  const m = mat.map((r) => [...r]);
  let rank = 0;
  for (let col = 0; col < cols && rank < rows; col++) {
    let pivot = rank;
    for (let i = rank + 1; i < rows; i++) {
      if (Math.abs(m[i][col]) > Math.abs(m[pivot][col])) {
        pivot = i;
      }
    }
    if (Math.abs(m[pivot][col]) < 1e-10) continue;
    [m[rank], m[pivot]] = [m[pivot], m[rank]];
    const div = m[rank][col];
    for (let j = col; j < cols; j++) m[rank][j] /= div;
    for (let i = 0; i < rows; i++) {
      if (i !== rank && Math.abs(m[i][col]) > 1e-10) {
        const factor = m[i][col];
        for (let j = col; j < cols; j++) {
          m[i][j] -= factor * m[rank][j];
        }
      }
    }
    rank++;
  }
  return rank;
}

export function solveLinearSystem(A: number[][], b: number[]): EquationResult {
  const n = A.length;
  const type = n === 2 ? 'linear2' : 'linear3';

  if (A.some((row) => row.some((v) => !Number.isFinite(v))) || b.some((v) => !Number.isFinite(v))) {
    return { ok: false, type, error: 'INVALID_INPUT' };
  }

  try {
    const detVal = cleanFloat(Number(math.det(A)));
    if (Math.abs(detVal) < 1e-10) {
      const rankA = matrixRank(A);
      const aug = A.map((row, idx) => [...row, b[idx]]);
      const rankAug = matrixRank(aug);
      return {
        ok: true,
        type,
        discriminant: detVal,
        status: rankAug > rankA ? 'no_solution' : 'infinite_solutions',
      };
    }

    const solved = math.lusolve(A, b) as number[][] | math.Matrix;
    const arr = Array.isArray(solved) ? solved : (solved.toArray() as number[][]);
    const solutionVector = arr.map((row) => cleanFloat(Array.isArray(row) ? row[0] : Number(row)));

    return {
      ok: true,
      type,
      discriminant: detVal,
      status: 'unique',
      solutionVector,
    };
  } catch {
    return { ok: false, type, error: 'SOLVE_ERROR' };
  }
}

export function computeDerivative(
  rawExpr: string,
  xPoint: number,
  decimals = 3
): DerivativeResult {
  if (!rawExpr.trim()) return { ok: false, error: 'EMPTY' };
  if (!Number.isFinite(xPoint)) return { ok: false, error: 'INVALID_POINT' };

  try {
    const normalized = normalizeExpression(rawExpr);
    const derivNode = math.derivative(normalized, 'x');
    const symbolic = derivNode.toString();
    const val = derivNode.evaluate({ x: xPoint });
    const num = cleanFloat(typeof val === 'number' ? val : Number(val));
    if (!Number.isFinite(num)) {
      return { ok: false, symbolic, error: 'MATH_ERROR' };
    }
    return {
      ok: true,
      symbolic,
      numericAtPoint: num,
      formatted: formatNumber(num, decimals),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'DERIVATIVE_ERROR',
    };
  }
}

export function computeDefiniteIntegral(
  rawExpr: string,
  a: number,
  b: number,
  decimals = 3
): IntegralResult {
  if (!rawExpr.trim()) return { ok: false, error: 'EMPTY' };
  if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, error: 'INVALID_LIMITS' };
  if (Math.abs(a - b) < 1e-14) {
    return { ok: true, value: 0, formatted: '0' };
  }

  try {
    const normalized = normalizeExpression(rawExpr);
    const compiled = math.compile(normalized);
    const f = (x: number): number => {
      const res = compiled.evaluate({ x });
      const v = typeof res === 'number' ? res : Number(res);
      if (!Number.isFinite(v)) throw new Error('SINGULARITY');
      return v;
    };

    const sign = a > b ? -1 : 1;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);

    const simpson = (x0: number, x2: number, f0: number, f1: number, f2: number) =>
      ((x2 - x0) / 6) * (f0 + 4 * f1 + f2);

    const adaptive = (
      x0: number,
      x2: number,
      f0: number,
      f1: number,
      f2: number,
      whole: number,
      eps: number,
      depth: number
    ): number => {
      const xm = (x0 + x2) / 2;
      const xL = (x0 + xm) / 2;
      const xR = (xm + x2) / 2;
      const fL = f(xL);
      const fR = f(xR);
      const left = simpson(x0, xm, f0, fL, f1);
      const right = simpson(xm, x2, f1, fR, f2);
      const delta = left + right - whole;
      if (depth <= 0 || Math.abs(delta) <= 15 * eps) {
        return left + right + delta / 15;
      }
      return (
        adaptive(x0, xm, f0, fL, f1, left, eps / 2, depth - 1) +
        adaptive(xm, x2, f1, fR, f2, right, eps / 2, depth - 1)
      );
    };

    // Split initial domain into 8 subintervals to prevent missed oscillations
    const segments = 8;
    const h = (hi - lo) / segments;
    let total = 0;
    for (let i = 0; i < segments; i++) {
      const s0 = lo + i * h;
      const s2 = s0 + h;
      const sm = (s0 + s2) / 2;
      const f0 = f(s0);
      const f1 = f(sm);
      const f2 = f(s2);
      const whole = simpson(s0, s2, f0, f1, f2);
      total += adaptive(s0, s2, f0, f1, f2, whole, 1e-9, 14);
    }

    const result = cleanFloat(sign * total);
    if (!Number.isFinite(result)) {
      return { ok: false, error: 'INTEGRAL_DIVERGED' };
    }
    return {
      ok: true,
      value: result,
      formatted: formatNumber(result, decimals),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'INTEGRAL_ERROR',
    };
  }
}

export function computeMatrixOp(
  op: 'add' | 'sub' | 'mul' | 'det' | 'inv' | 'trans' | 'scalar',
  A: number[][],
  B?: number[][],
  scalar = 2
): MatrixOpResult {
  try {
    if (A.some((r) => r.some((v) => !Number.isFinite(v)))) {
      return { ok: false, error: 'INVALID_MATRIX_A' };
    }
    if ((op === 'add' || op === 'sub' || op === 'mul') && (!B || B.some((r) => r.some((v) => !Number.isFinite(v))))) {
      return { ok: false, error: 'INVALID_MATRIX_B' };
    }

    if (op === 'det') {
      const detVal = cleanFloat(Number(math.det(A)));
      return { ok: true, scalar: detVal };
    }

    if (op === 'trans') {
      const res = math.transpose(A) as number[][];
      return { ok: true, matrix: res.map((r) => r.map(cleanFloat)) };
    }

    if (op === 'scalar') {
      if (!Number.isFinite(scalar)) return { ok: false, error: 'INVALID_SCALAR' };
      const res = math.multiply(scalar, A) as number[][];
      return { ok: true, matrix: res.map((r) => r.map(cleanFloat)) };
    }

    if (op === 'inv') {
      const detVal = cleanFloat(Number(math.det(A)));
      if (Math.abs(detVal) < 1e-11) {
        return { ok: false, error: 'SINGULAR_MATRIX' };
      }
      const res = math.inv(A) as number[][];
      return { ok: true, matrix: res.map((r) => r.map(cleanFloat)) };
    }

    if (op === 'add' && B) {
      const res = math.add(A, B) as number[][];
      return { ok: true, matrix: res.map((r) => r.map(cleanFloat)) };
    }

    if (op === 'sub' && B) {
      const res = math.subtract(A, B) as number[][];
      return { ok: true, matrix: res.map((r) => r.map(cleanFloat)) };
    }

    if (op === 'mul' && B) {
      const res = math.multiply(A, B) as number[][];
      return { ok: true, matrix: res.map((r) => r.map(cleanFloat)) };
    }

    return { ok: false, error: 'UNSUPPORTED_OP' };
  } catch {
    return { ok: false, error: 'MATRIX_ERROR' };
  }
}
