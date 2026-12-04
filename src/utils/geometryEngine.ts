import { cleanFloat } from './mathEngine';

export type Shape2DId =
  | 'rectangle'
  | 'square'
  | 'circle'
  | 'sector'
  | 'triangle-bh'
  | 'triangle-sss'
  | 'trapezoid'
  | 'polygon';

export type Solid3DId =
  | 'cube'
  | 'prism'
  | 'cylinder'
  | 'cone'
  | 'sphere'
  | 'pyramid';

export interface Shape2DResult {
  valid: boolean;
  area: number;
  perimeter: number;
  formula: string;
}

export function heronArea(a: number, b: number, c: number): number {
  if (a <= 0 || b <= 0 || c <= 0) return NaN;
  if (a + b <= c || a + c <= b || b + c <= a) return NaN;
  const s = (a + b + c) / 2;
  const inside = s * (s - a) * (s - b) * (s - c);
  return inside > 0 ? Math.sqrt(inside) : NaN;
}

export function solveShape2D(
  shape: Shape2DId,
  v: { a?: number; b?: number; c?: number; h?: number; r?: number; theta?: number; n?: number; s?: number }
): Shape2DResult {
  const a = v.a ?? 0;
  const b = v.b ?? 0;
  const c = v.c ?? 0;
  const h = v.h ?? 0;
  const r = v.r ?? 0;
  const theta = v.theta ?? 0;
  const n = Math.round(v.n ?? 0);
  const s = v.s ?? 0;

  switch (shape) {
    case 'rectangle': {
      if (a <= 0 || b <= 0) return { valid: false, area: NaN, perimeter: NaN, formula: 'A = a × b' };
      return {
        valid: true,
        area: cleanFloat(a * b),
        perimeter: cleanFloat(2 * (a + b)),
        formula: 'A = a × b  |  P = 2(a + b)',
      };
    }
    case 'square': {
      if (a <= 0) return { valid: false, area: NaN, perimeter: NaN, formula: 'A = a²' };
      return {
        valid: true,
        area: cleanFloat(a * a),
        perimeter: cleanFloat(4 * a),
        formula: 'A = a²  |  P = 4a',
      };
    }
    case 'circle': {
      if (r <= 0) return { valid: false, area: NaN, perimeter: NaN, formula: 'A = πr²' };
      return {
        valid: true,
        area: cleanFloat(Math.PI * r * r),
        perimeter: cleanFloat(2 * Math.PI * r),
        formula: 'A = πr²  |  C = 2πr',
      };
    }
    case 'sector': {
      if (r <= 0 || theta <= 0 || theta > 360) {
        return { valid: false, area: NaN, perimeter: NaN, formula: 'A = (θ/360)πr²' };
      }
      const arc = (theta / 360) * 2 * Math.PI * r;
      return {
        valid: true,
        area: cleanFloat((theta / 360) * Math.PI * r * r),
        perimeter: cleanFloat(arc + 2 * r),
        formula: 'A = (θ/360)πr²  |  P = 2r + L_arc',
      };
    }
    case 'triangle-bh': {
      if (b <= 0 || h <= 0) return { valid: false, area: NaN, perimeter: NaN, formula: 'A = ½ b × h' };
      const sideEst = Math.hypot(b / 2, h);
      return {
        valid: true,
        area: cleanFloat(0.5 * b * h),
        perimeter: cleanFloat(b + 2 * sideEst),
        formula: 'A = ½ × b × h',
      };
    }
    case 'triangle-sss': {
      const area = heronArea(a, b, c);
      if (!Number.isFinite(area)) {
        return { valid: false, area: NaN, perimeter: NaN, formula: 'A = √[s(s-a)(s-b)(s-c)]' };
      }
      return {
        valid: true,
        area: cleanFloat(area),
        perimeter: cleanFloat(a + b + c),
        formula: 'A = √[s(s-a)(s-b)(s-c)]',
      };
    }
    case 'trapezoid': {
      if (a <= 0 || b <= 0 || h <= 0) {
        return { valid: false, area: NaN, perimeter: NaN, formula: 'A = ½(a + b) × h' };
      }
      const leg = Math.hypot((a - b) / 2, h);
      return {
        valid: true,
        area: cleanFloat(((a + b) / 2) * h),
        perimeter: cleanFloat(a + b + 2 * leg),
        formula: 'A = ½(a + b) × h',
      };
    }
    case 'polygon': {
      if (n < 3 || s <= 0) {
        return { valid: false, area: NaN, perimeter: NaN, formula: 'A = (n·s²) / (4 tan(π/n))' };
      }
      const area = (n * s * s) / (4 * Math.tan(Math.PI / n));
      return {
        valid: true,
        area: cleanFloat(area),
        perimeter: cleanFloat(n * s),
        formula: 'A = (n·s²) / (4·tan(π/n))',
      };
    }
  }
}

export interface IrregularQuadResult {
  valid: boolean;
  tri1Area: number;
  tri2Area: number;
  totalAreaM2: number;
  donum: number;
  perimeter: number;
}

export function solveIrregularQuad(
  a: number,
  b: number,
  c: number,
  d: number,
  e: number
): IrregularQuadResult {
  const t1 = heronArea(a, b, e);
  const t2 = heronArea(c, d, e);
  if (!Number.isFinite(t1) || !Number.isFinite(t2)) {
    return {
      valid: false,
      tri1Area: NaN,
      tri2Area: NaN,
      totalAreaM2: NaN,
      donum: NaN,
      perimeter: NaN,
    };
  }
  const total = t1 + t2;
  return {
    valid: true,
    tri1Area: cleanFloat(t1),
    tri2Area: cleanFloat(t2),
    totalAreaM2: cleanFloat(total),
    donum: cleanFloat(total / 2500),
    perimeter: cleanFloat(a + b + c + d),
  };
}

export interface Solid3DResult {
  valid: boolean;
  volume: number;
  lateralArea: number;
  totalSurfaceArea: number;
  formula: string;
}

export function solveSolid3D(
  solid: Solid3DId,
  v: { a?: number; b?: number; h?: number; r?: number }
): Solid3DResult {
  const a = v.a ?? 0;
  const b = v.b ?? 0;
  const h = v.h ?? 0;
  const r = v.r ?? 0;

  switch (solid) {
    case 'cube': {
      if (a <= 0) return { valid: false, volume: NaN, lateralArea: NaN, totalSurfaceArea: NaN, formula: 'V = a³' };
      return {
        valid: true,
        volume: cleanFloat(a * a * a),
        lateralArea: cleanFloat(4 * a * a),
        totalSurfaceArea: cleanFloat(6 * a * a),
        formula: 'V = a³  |  SA = 6a²',
      };
    }
    case 'prism': {
      if (a <= 0 || b <= 0 || h <= 0) {
        return { valid: false, volume: NaN, lateralArea: NaN, totalSurfaceArea: NaN, formula: 'V = a × b × h' };
      }
      return {
        valid: true,
        volume: cleanFloat(a * b * h),
        lateralArea: cleanFloat(2 * (a + b) * h),
        totalSurfaceArea: cleanFloat(2 * (a * b + a * h + b * h)),
        formula: 'V = a·b·h  |  SA = 2(ab + ah + bh)',
      };
    }
    case 'cylinder': {
      if (r <= 0 || h <= 0) {
        return { valid: false, volume: NaN, lateralArea: NaN, totalSurfaceArea: NaN, formula: 'V = πr²h' };
      }
      const lat = 2 * Math.PI * r * h;
      return {
        valid: true,
        volume: cleanFloat(Math.PI * r * r * h),
        lateralArea: cleanFloat(lat),
        totalSurfaceArea: cleanFloat(lat + 2 * Math.PI * r * r),
        formula: 'V = πr²h  |  SA = 2πrh + 2πr²',
      };
    }
    case 'cone': {
      if (r <= 0 || h <= 0) {
        return { valid: false, volume: NaN, lateralArea: NaN, totalSurfaceArea: NaN, formula: 'V = ⅓πr²h' };
      }
      const slant = Math.hypot(r, h);
      const lat = Math.PI * r * slant;
      return {
        valid: true,
        volume: cleanFloat((1 / 3) * Math.PI * r * r * h),
        lateralArea: cleanFloat(lat),
        totalSurfaceArea: cleanFloat(lat + Math.PI * r * r),
        formula: 'V = ⅓πr²h  |  LA = πr√(r²+h²)',
      };
    }
    case 'sphere': {
      if (r <= 0) {
        return { valid: false, volume: NaN, lateralArea: NaN, totalSurfaceArea: NaN, formula: 'V = (4/3)πr³' };
      }
      const sa = 4 * Math.PI * r * r;
      return {
        valid: true,
        volume: cleanFloat((4 / 3) * Math.PI * r * r * r),
        lateralArea: cleanFloat(sa),
        totalSurfaceArea: cleanFloat(sa),
        formula: 'V = ⁴⁄₃πr³  |  SA = 4πr²',
      };
    }
    case 'pyramid': {
      if (a <= 0 || h <= 0) {
        return { valid: false, volume: NaN, lateralArea: NaN, totalSurfaceArea: NaN, formula: 'V = ⅓a²h' };
      }
      const slantH = Math.hypot(a / 2, h);
      const lat = 2 * a * slantH;
      return {
        valid: true,
        volume: cleanFloat((1 / 3) * a * a * h),
        lateralArea: cleanFloat(lat),
        totalSurfaceArea: cleanFloat(a * a + lat),
        formula: 'V = ⅓a²h  |  LA = 2a√((a/2)²+h²)',
      };
    }
  }
}
