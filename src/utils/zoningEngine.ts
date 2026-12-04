import { cleanFloat } from './mathEngine';

export interface BCRResult {
  valid: boolean;
  landAreaM2: number;
  builtAreaM2: number;
  voidAreaM2: number;
  builtPct: number;
  voidPct: number;
  floors: number;
  gfaM2: number;
  far: number;
}

export function solveBCR(params: {
  mode: 'direct' | 'reverse';
  landAreaM2: number;
  targetPct: number;
  builtAreaInputM2: number;
  floors: number;
}): BCRResult {
  const land = params.landAreaM2;
  const floors = Math.max(1, Math.round(params.floors || 1));

  if (!Number.isFinite(land) || land <= 0) {
    return {
      valid: false,
      landAreaM2: 0,
      builtAreaM2: 0,
      voidAreaM2: 0,
      builtPct: 0,
      voidPct: 0,
      floors,
      gfaM2: 0,
      far: 0,
    };
  }

  let built = 0;
  let builtPct = 0;

  if (params.mode === 'direct') {
    builtPct = Math.max(0, Math.min(100, Number.isFinite(params.targetPct) ? params.targetPct : 0));
    built = (land * builtPct) / 100;
  } else {
    built = Math.max(0, Number.isFinite(params.builtAreaInputM2) ? params.builtAreaInputM2 : 0);
    builtPct = (built / land) * 100;
  }

  const voidArea = Math.max(0, land - built);
  const voidPct = Math.max(0, 100 - builtPct);
  const gfaM2 = built * floors;
  const far = gfaM2 / land;

  return {
    valid: true,
    landAreaM2: cleanFloat(land),
    builtAreaM2: cleanFloat(built),
    voidAreaM2: cleanFloat(voidArea),
    builtPct: cleanFloat(builtPct),
    voidPct: cleanFloat(voidPct),
    floors,
    gfaM2: cleanFloat(gfaM2),
    far: cleanFloat(far),
  };
}

export interface SetbacksResult {
  valid: boolean;
  plotWidthM: number;
  plotDepthM: number;
  netWidthM: number;
  netDepthM: number;
  totalPlotAreaM2: number;
  netBuildableAreaM2: number;
  setbackVoidAreaM2: number;
  coveragePct: number;
}

export function solveSetbacks(params: {
  plotWidthM: number;
  plotDepthM: number;
  frontM: number;
  rearM: number;
  rightM: number;
  leftM: number;
}): SetbacksResult {
  const w = params.plotWidthM;
  const d = params.plotDepthM;
  const f = Math.max(0, params.frontM || 0);
  const r = Math.max(0, params.rearM || 0);
  const rt = Math.max(0, params.rightM || 0);
  const lf = Math.max(0, params.leftM || 0);

  if (!Number.isFinite(w) || !Number.isFinite(d) || w <= 0 || d <= 0) {
    return {
      valid: false,
      plotWidthM: 0,
      plotDepthM: 0,
      netWidthM: 0,
      netDepthM: 0,
      totalPlotAreaM2: 0,
      netBuildableAreaM2: 0,
      setbackVoidAreaM2: 0,
      coveragePct: 0,
    };
  }

  const netW = w - rt - lf;
  const netD = d - f - r;
  const totalPlotArea = w * d;

  if (netW <= 0 || netD <= 0) {
    return {
      valid: false,
      plotWidthM: cleanFloat(w),
      plotDepthM: cleanFloat(d),
      netWidthM: cleanFloat(Math.max(0, netW)),
      netDepthM: cleanFloat(Math.max(0, netD)),
      totalPlotAreaM2: cleanFloat(totalPlotArea),
      netBuildableAreaM2: 0,
      setbackVoidAreaM2: cleanFloat(totalPlotArea),
      coveragePct: 0,
    };
  }

  const netArea = netW * netD;
  const voidArea = totalPlotArea - netArea;
  const coveragePct = (netArea / totalPlotArea) * 100;

  return {
    valid: true,
    plotWidthM: cleanFloat(w),
    plotDepthM: cleanFloat(d),
    netWidthM: cleanFloat(netW),
    netDepthM: cleanFloat(netD),
    totalPlotAreaM2: cleanFloat(totalPlotArea),
    netBuildableAreaM2: cleanFloat(netArea),
    setbackVoidAreaM2: cleanFloat(voidArea),
    coveragePct: cleanFloat(coveragePct),
  };
}

export interface SpaceZoneInput {
  id: string;
  name: string;
  pct: number;
}

export interface SpaceAllocationResult {
  zones: (SpaceZoneInput & { areaM2: number })[];
  totalPct: number;
  remainingPct: number;
  remainingAreaM2: number;
  status: 'perfect' | 'under' | 'over';
}

export function solveSpaceZones(
  targetAreaM2: number,
  zones: SpaceZoneInput[]
): SpaceAllocationResult {
  const safeTarget = Number.isFinite(targetAreaM2) && targetAreaM2 > 0 ? targetAreaM2 : 0;
  let totalPct = 0;
  const computed = zones.map((z) => {
    const pct = Math.max(0, Number.isFinite(z.pct) ? z.pct : 0);
    totalPct += pct;
    return {
      ...z,
      pct: cleanFloat(pct),
      areaM2: cleanFloat((safeTarget * pct) / 100),
    };
  });

  totalPct = cleanFloat(totalPct);
  const remainingPct = cleanFloat(100 - totalPct);
  const remainingAreaM2 = cleanFloat((safeTarget * remainingPct) / 100);

  let status: 'perfect' | 'under' | 'over' = 'under';
  if (Math.abs(totalPct - 100) < 0.01) {
    status = 'perfect';
  } else if (totalPct > 100) {
    status = 'over';
  }

  return {
    zones: computed,
    totalPct,
    remainingPct,
    remainingAreaM2,
    status,
  };
}
