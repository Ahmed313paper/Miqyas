import { cleanFloat } from './mathEngine';

export type LinearScaleUnit = 'm' | 'cm' | 'mm' | 'ft' | 'in';
export type AreaScaleUnit = 'm2' | 'cm2' | 'mm2' | 'ft2';
export type PaperSizeId = 'A0' | 'A1' | 'A2' | 'A3' | 'A4';
export type SheetOrientationOption = 'auto' | 'landscape' | 'portrait';

export const LINEAR_TO_METERS: Record<LinearScaleUnit, number> = {
  m: 1,
  cm: 0.01,
  mm: 0.001,
  ft: 0.3048,
  in: 0.0254,
};

export const AREA_TO_SQ_METERS: Record<AreaScaleUnit, number> = {
  m2: 1,
  cm2: 1e-4,
  mm2: 1e-6,
  ft2: 0.09290304,
};

export const PAPER_SIZES_MM: Record<PaperSizeId, { short: number; long: number }> = {
  A0: { short: 841, long: 1189 },
  A1: { short: 594, long: 841 },
  A2: { short: 420, long: 594 },
  A3: { short: 297, long: 420 },
  A4: { short: 210, long: 297 },
};

export const QUICK_SCALES = [20, 25, 50, 100, 200, 250, 500, 1000] as const;
export const MATRIX_SCALES = [20, 50, 100, 200, 500] as const;
export const STANDARD_ARCHITECTURAL_SCALES = [
  10, 20, 25, 50, 75, 100, 125, 200, 250, 500, 1000, 2000, 5000,
] as const;

export function convertLinearScale(
  value: number,
  fromUnit: LinearScaleUnit,
  scaleRatio: number,
  direction: 'real-to-drawing' | 'drawing-to-real',
  toUnit: LinearScaleUnit
): number {
  if (!Number.isFinite(value) || !Number.isFinite(scaleRatio) || scaleRatio <= 0) {
    return NaN;
  }
  const inputMeters = value * LINEAR_TO_METERS[fromUnit];
  const convertedMeters =
    direction === 'real-to-drawing' ? inputMeters / scaleRatio : inputMeters * scaleRatio;
  return cleanFloat(convertedMeters / LINEAR_TO_METERS[toUnit]);
}

export function computeSimultaneousScaleMatrix(
  realValue: number,
  fromUnit: LinearScaleUnit,
  outUnit: LinearScaleUnit
): { scale: number; value: number }[] {
  return MATRIX_SCALES.map((scale) => ({
    scale,
    value: convertLinearScale(realValue, fromUnit, scale, 'real-to-drawing', outUnit),
  }));
}

export function convertScaleToScale(
  paperLength: number,
  paperUnit: 'cm' | 'mm',
  sourceScale: number,
  targetScale: number
): { targetLength: number; realMeters: number } {
  if (
    !Number.isFinite(paperLength) ||
    !Number.isFinite(sourceScale) ||
    !Number.isFinite(targetScale) ||
    sourceScale <= 0 ||
    targetScale <= 0
  ) {
    return { targetLength: NaN, realMeters: NaN };
  }
  const paperMeters = paperLength * LINEAR_TO_METERS[paperUnit];
  const realMeters = cleanFloat(paperMeters * sourceScale);
  const targetMeters = realMeters / targetScale;
  const targetLength = cleanFloat(targetMeters / LINEAR_TO_METERS[paperUnit]);
  return { targetLength, realMeters };
}

export function convertAreaScale(
  areaValue: number,
  fromUnit: AreaScaleUnit,
  scaleRatio: number,
  direction: 'real-to-drawing' | 'drawing-to-real',
  toUnit: AreaScaleUnit
): number {
  if (!Number.isFinite(areaValue) || !Number.isFinite(scaleRatio) || scaleRatio <= 0) {
    return NaN;
  }
  const sqScale = scaleRatio * scaleRatio;
  const inputSqM = areaValue * AREA_TO_SQ_METERS[fromUnit];
  const convertedSqM =
    direction === 'real-to-drawing' ? inputSqM / sqScale : inputSqM * sqScale;
  return cleanFloat(convertedSqM / AREA_TO_SQ_METERS[toUnit]);
}

export interface SheetFitResult {
  fits: boolean;
  recommendedScale: number | null;
  orientationUsed: 'landscape' | 'portrait';
  paperWidthMm: number;
  paperHeightMm: number;
  printableWidthMm: number;
  printableHeightMm: number;
  drawnWidthCm: number;
  drawnLengthCm: number;
  drawnWidthMm: number;
  drawnHeightMm: number;
  utilizationPercent: number;
}

export function computeSheetFit(
  projectWidthM: number,
  projectLengthM: number,
  paperSize: PaperSizeId,
  orientation: SheetOrientationOption,
  marginMm = 15
): SheetFitResult {
  const dims = PAPER_SIZES_MM[paperSize];
  const safeMargin = Number.isFinite(marginMm) && marginMm >= 0 ? marginMm : 15;

  const evaluateOrientation = (ori: 'landscape' | 'portrait'): SheetFitResult => {
    const paperW = ori === 'landscape' ? dims.long : dims.short;
    const paperH = ori === 'landscape' ? dims.short : dims.long;
    const printW = Math.max(1, paperW - 2 * safeMargin);
    const printH = Math.max(1, paperH - 2 * safeMargin);

    if (
      !Number.isFinite(projectWidthM) ||
      !Number.isFinite(projectLengthM) ||
      projectWidthM <= 0 ||
      projectLengthM <= 0
    ) {
      return {
        fits: false,
        recommendedScale: null,
        orientationUsed: ori,
        paperWidthMm: paperW,
        paperHeightMm: paperH,
        printableWidthMm: printW,
        printableHeightMm: printH,
        drawnWidthCm: 0,
        drawnLengthCm: 0,
        drawnWidthMm: 0,
        drawnHeightMm: 0,
        utilizationPercent: 0,
      };
    }

    const projWMm = projectWidthM * 1000;
    const projLMm = projectLengthM * 1000;

    for (const s of STANDARD_ARCHITECTURAL_SCALES) {
      const drawnW = projWMm / s;
      const drawnL = projLMm / s;

      const fitsDirect = drawnW <= printW + 1e-6 && drawnL <= printH + 1e-6;
      const fitsRotatedProj =
        orientation === 'auto' && drawnL <= printW + 1e-6 && drawnW <= printH + 1e-6;

      if (fitsDirect || fitsRotatedProj) {
        const finalDrawW = fitsDirect ? drawnW : drawnL;
        const finalDrawH = fitsDirect ? drawnL : drawnW;
        const util = Math.min(100, ((finalDrawW * finalDrawH) / (printW * printH)) * 100);
        return {
          fits: true,
          recommendedScale: s,
          orientationUsed: ori,
          paperWidthMm: paperW,
          paperHeightMm: paperH,
          printableWidthMm: printW,
          printableHeightMm: printH,
          drawnWidthCm: cleanFloat(drawnW / 10),
          drawnLengthCm: cleanFloat(drawnL / 10),
          drawnWidthMm: cleanFloat(finalDrawW),
          drawnHeightMm: cleanFloat(finalDrawH),
          utilizationPercent: cleanFloat(util),
        };
      }
    }

    return {
      fits: false,
      recommendedScale: null,
      orientationUsed: ori,
      paperWidthMm: paperW,
      paperHeightMm: paperH,
      printableWidthMm: printW,
      printableHeightMm: printH,
      drawnWidthCm: 0,
      drawnLengthCm: 0,
      drawnWidthMm: 0,
      drawnHeightMm: 0,
      utilizationPercent: 0,
    };
  };

  if (orientation !== 'auto') {
    return evaluateOrientation(orientation);
  }

  const land = evaluateOrientation('landscape');
  const port = evaluateOrientation('portrait');
  if (!land.fits && !port.fits) return land;
  if (land.fits && !port.fits) return land;
  if (!land.fits && port.fits) return port;
  // Both fit: pick largest scale (smallest denominator), or higher utilization if equal
  if ((land.recommendedScale ?? Infinity) !== (port.recommendedScale ?? Infinity)) {
    return (land.recommendedScale ?? Infinity) < (port.recommendedScale ?? Infinity) ? land : port;
  }
  return land.utilizationPercent >= port.utilizationPercent ? land : port;
}
