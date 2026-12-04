import { cleanFloat } from './mathEngine';

export type StairLayoutType = 'straight' | 'L' | 'U';
export type StairPresetId = 'comfort' | 'standard' | 'compact';
export type BlondelStatus = 'ideal' | 'acceptable' | 'uncomfortable';

export interface StairSolution {
  floorHeightM: number;
  floorHeightCm: number;
  layout: StairLayoutType;
  slabThicknessCm: number;
  landingWidthCm: number;
  risersCount: number;
  treadsCount: number;
  riserCm: number;
  treadCm: number;
  blondelCm: number;
  blondelStatus: BlondelStatus;
  slopeAngleDeg: number;
  totalRunM: number;
  totalRunCm: number;
  footprintPrimaryM: number;
  footprintSecondaryM: number;
  flight1Risers: number;
  flight2Risers: number;
  minCeilingOpeningM: number;
  minCeilingOpeningCm: number;
  clearHeadroomCm: number;
  underSlabRunCm: number;
}

const PRESET_TARGET_RISER: Record<StairPresetId, number> = {
  comfort: 15.4,
  standard: 16.5,
  compact: 17.6,
};

const PRESET_TARGET_BLONDEL: Record<StairPresetId, number> = {
  comfort: 62.5,
  standard: 62.5,
  compact: 61.5,
};

export function computePresetParameters(
  floorHeightM: number,
  preset: StairPresetId
): { risersCount: number; treadCm: number } {
  const safeHeightCm = Number.isFinite(floorHeightM) && floorHeightM > 0.3 ? floorHeightM * 100 : 340;
  const targetR = PRESET_TARGET_RISER[preset];
  const risersCount = Math.max(2, Math.round(safeHeightCm / targetR));
  const actualR = safeHeightCm / risersCount;
  const rawT = PRESET_TARGET_BLONDEL[preset] - 2 * actualR;
  const clampedT = Math.max(24, Math.min(34, rawT));
  const treadCm = Math.round(clampedT * 2) / 2;
  return { risersCount, treadCm };
}

export function solveStaircase(params: {
  floorHeightM: number;
  layout: StairLayoutType;
  slabThicknessCm: number;
  landingWidthCm: number;
  risersCount: number;
  treadCm: number;
  clearHeadroomCm?: number;
}): StairSolution {
  const clearHeadroomCm = params.clearHeadroomCm ?? 210;
  const floorHeightM =
    Number.isFinite(params.floorHeightM) && params.floorHeightM > 0 ? params.floorHeightM : 3.4;
  const floorHeightCm = cleanFloat(floorHeightM * 100);
  const slabThicknessCm =
    Number.isFinite(params.slabThicknessCm) && params.slabThicknessCm >= 0
      ? params.slabThicknessCm
      : 20;
  const landingWidthCm =
    Number.isFinite(params.landingWidthCm) && params.landingWidthCm > 0
      ? params.landingWidthCm
      : 120;

  const risersCount = Math.max(2, Math.round(params.risersCount || 20));
  const treadCm =
    Number.isFinite(params.treadCm) && params.treadCm >= 15 ? params.treadCm : 30;
  const treadsCount = Math.max(1, risersCount - 1);

  const riserCm = cleanFloat(floorHeightCm / risersCount);
  const blondelCm = cleanFloat(2 * riserCm + treadCm);

  let blondelStatus: BlondelStatus = 'uncomfortable';
  if (blondelCm >= 60 && blondelCm <= 64) {
    blondelStatus = 'ideal';
  } else if (blondelCm >= 58 && blondelCm <= 66) {
    blondelStatus = 'acceptable';
  }

  const slopeAngleDeg = cleanFloat((Math.atan2(riserCm, treadCm) * 180) / Math.PI);

  // Layout geometry
  const flight1Risers = params.layout === 'straight' ? risersCount : Math.floor(risersCount / 2);
  const flight2Risers = params.layout === 'straight' ? 0 : risersCount - flight1Risers;

  let totalRunCm = 0;
  let footprintPrimaryCm = 0;
  let footprintSecondaryCm = landingWidthCm;

  if (params.layout === 'straight') {
    totalRunCm = treadsCount * treadCm;
    footprintPrimaryCm = totalRunCm;
    footprintSecondaryCm = landingWidthCm;
  } else if (params.layout === 'L') {
    const f1Treads = Math.max(0, flight1Risers - 1);
    const f2Treads = Math.max(0, flight2Risers - 1);
    const arm1 = f1Treads * treadCm + landingWidthCm;
    const arm2 = f2Treads * treadCm + landingWidthCm;
    footprintPrimaryCm = arm1;
    footprintSecondaryCm = arm2;
    totalRunCm = arm1 + Math.max(0, f2Treads * treadCm);
  } else {
    // U-Shape with intermediate landing: two parallel flights sharing landingWidthCm
    const f1Treads = Math.max(0, flight1Risers - 1);
    const f2Treads = Math.max(0, flight2Risers - 1);
    const maxFlightRun = Math.max(f1Treads, f2Treads) * treadCm;
    footprintPrimaryCm = maxFlightRun + landingWidthCm;
    footprintSecondaryCm = landingWidthCm * 2 + 10; // two flights + stairwell gap
    totalRunCm = footprintPrimaryCm;
  }

  totalRunCm = cleanFloat(totalRunCm);
  const totalRunM = cleanFloat(totalRunCm / 100);
  const footprintPrimaryM = cleanFloat(footprintPrimaryCm / 100);
  const footprintSecondaryM = cleanFloat(footprintSecondaryCm / 100);

  // Minimum ceiling opening required for 2.10 m vertical headroom clearance
  const requiredVerticalClearanceCm = clearHeadroomCm + slabThicknessCm;
  const straightSlopeRunCm = treadsCount * treadCm;
  const rawOpeningCm = (requiredVerticalClearanceCm * treadCm) / riserCm;
  const minCeilingOpeningCm = cleanFloat(
    Math.max(treadCm, Math.min(totalRunCm, rawOpeningCm))
  );
  const minCeilingOpeningM = cleanFloat(minCeilingOpeningCm / 100);
  const underSlabRunCm = cleanFloat(Math.max(0, straightSlopeRunCm - rawOpeningCm));

  return {
    floorHeightM: cleanFloat(floorHeightM),
    floorHeightCm,
    layout: params.layout,
    slabThicknessCm: cleanFloat(slabThicknessCm),
    landingWidthCm: cleanFloat(landingWidthCm),
    risersCount,
    treadsCount,
    riserCm,
    treadCm: cleanFloat(treadCm),
    blondelCm,
    blondelStatus,
    slopeAngleDeg,
    totalRunM,
    totalRunCm,
    footprintPrimaryM,
    footprintSecondaryM,
    flight1Risers,
    flight2Risers,
    minCeilingOpeningM,
    minCeilingOpeningCm,
    clearHeadroomCm,
    underSlabRunCm,
  };
}

export type RampInputMode = 'ratio' | 'percent';

export interface RampSolution {
  verticalRiseM: number;
  ratioX: number;
  gradePercent: number;
  horizontalRunM: number;
  inclinedLengthM: number;
  angleDeg: number;
  needsRestLanding: boolean;
}

export function solveRamp(params: {
  verticalRiseM: number;
  mode: RampInputMode;
  ratioX: number;
  gradePercent: number;
}): RampSolution {
  const verticalRiseM =
    Number.isFinite(params.verticalRiseM) && params.verticalRiseM > 0
      ? params.verticalRiseM
      : 0.9;

  let ratioX = 12;
  let gradePercent = 100 / 12;

  if (params.mode === 'ratio') {
    ratioX = Number.isFinite(params.ratioX) && params.ratioX > 0 ? params.ratioX : 12;
    gradePercent = 100 / ratioX;
  } else {
    gradePercent =
      Number.isFinite(params.gradePercent) && params.gradePercent > 0 ? params.gradePercent : 8.33;
    ratioX = 100 / gradePercent;
  }

  const horizontalRunM = cleanFloat(verticalRiseM * ratioX);
  const inclinedLengthM = cleanFloat(Math.hypot(verticalRiseM, horizontalRunM));
  const angleDeg = cleanFloat((Math.atan2(verticalRiseM, horizontalRunM) * 180) / Math.PI);

  // Accessibility notice for 1:12 ramps (or gentler/around 1:12 wheelchair ramps) exceeding 9.0 m
  const isAccessibleRamp = ratioX >= 11.5 && ratioX <= 12.5;
  const needsRestLanding = isAccessibleRamp && horizontalRunM > 9.0;

  return {
    verticalRiseM: cleanFloat(verticalRiseM),
    ratioX: cleanFloat(ratioX),
    gradePercent: cleanFloat(gradePercent),
    horizontalRunM,
    inclinedLengthM,
    angleDeg,
    needsRestLanding,
  };
}
