import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Compass,
  Minus,
  Plus,
} from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { getCopy } from '../../utils/i18n';
import { formatNumber } from '../../utils/mathEngine';
import {
  computePresetParameters,
  RampInputMode,
  solveRamp,
  solveStaircase,
  StairLayoutType,
  StairPresetId,
} from '../../utils/stairsRampsEngine';

interface StairsAndRampsPageProps {
  onBack: () => void;
}

type ToolSubTab = 'stairs' | 'ramps';
type RampPresetId = '1:12' | '1:10' | '1:8' | '2%' | 'custom';

export const StairsAndRampsPage: React.FC<StairsAndRampsPageProps> = ({ onBack }) => {
  const { settings, sendValueToTab, openSaveSheet } = useAppBridge();
  const t = getCopy(settings.language);
  const isRtl = settings.language === 'ar';

  const [subTab, setSubTab] = useState<ToolSubTab>('stairs');

  // --- Stairs State ---
  const [heightUnit, setHeightUnit] = useState<'m' | 'cm'>('m');
  const [heightInput, setHeightInput] = useState<string>('3.40');
  const [layout, setLayout] = useState<StairLayoutType>('straight');
  const [slabThickness, setSlabThickness] = useState<string>('20');
  const [landingWidth, setLandingWidth] = useState<string>('120');
  const [activePreset, setActivePreset] = useState<StairPresetId | null>('standard');

  const initialStd = computePresetParameters(3.4, 'standard');
  const [risersCount, setRisersCount] = useState<number>(initialStd.risersCount);
  const [treadCm, setTreadCm] = useState<number>(initialStd.treadCm);

  const floorHeightM = useMemo(() => {
    const num = Number(heightInput);
    if (!Number.isFinite(num) || num <= 0) return 3.4;
    return heightUnit === 'm' ? num : num / 100;
  }, [heightInput, heightUnit]);

  // Keep preset synchronized when floor height changes while a preset is active
  useEffect(() => {
    if (activePreset) {
      const next = computePresetParameters(floorHeightM, activePreset);
      setRisersCount(next.risersCount);
      setTreadCm(next.treadCm);
    }
  }, [floorHeightM, activePreset]);

  const stairSol = useMemo(
    () =>
      solveStaircase({
        floorHeightM,
        layout,
        slabThicknessCm: Number(slabThickness) >= 0 ? Number(slabThickness) : 20,
        landingWidthCm: Number(landingWidth) > 0 ? Number(landingWidth) : 120,
        risersCount,
        treadCm,
      }),
    [floorHeightM, layout, slabThickness, landingWidth, risersCount, treadCm]
  );

  const selectPreset = (preset: StairPresetId) => {
    setActivePreset(preset);
    const next = computePresetParameters(floorHeightM, preset);
    setRisersCount(next.risersCount);
    setTreadCm(next.treadCm);
  };

  const stepRisers = (delta: number) => {
    setActivePreset(null);
    setRisersCount((prev) => Math.max(2, Math.min(60, prev + delta)));
  };

  const stepTread = (delta: number) => {
    setActivePreset(null);
    setTreadCm((prev) => Math.max(18, Math.min(45, Math.round((prev + delta) * 2) / 2)));
  };

  // --- Ramps State ---
  const [rampPreset, setRampPreset] = useState<RampPresetId>('1:12');
  const [rampMode, setRampMode] = useState<RampInputMode>('ratio');
  const [rampRatioInput, setRampRatioInput] = useState<string>('12');
  const [rampPercentInput, setRampPercentInput] = useState<string>('8.33');
  const [riseUnit, setRiseUnit] = useState<'m' | 'cm'>('m');
  const [riseInput, setRiseInput] = useState<string>('0.90');

  const verticalRiseM = useMemo(() => {
    const val = Number(riseInput);
    if (!Number.isFinite(val) || val <= 0) return 0.9;
    return riseUnit === 'm' ? val : val / 100;
  }, [riseInput, riseUnit]);

  const rampSol = useMemo(
    () =>
      solveRamp({
        verticalRiseM,
        mode: rampMode,
        ratioX: Number(rampRatioInput) > 0 ? Number(rampRatioInput) : 12,
        gradePercent: Number(rampPercentInput) > 0 ? Number(rampPercentInput) : 8.33,
      }),
    [verticalRiseM, rampMode, rampRatioInput, rampPercentInput]
  );

  const applyRampPreset = (preset: RampPresetId) => {
    setRampPreset(preset);
    if (preset === '1:12') {
      setRampMode('ratio');
      setRampRatioInput('12');
      setRampPercentInput('8.33');
    } else if (preset === '1:10') {
      setRampMode('ratio');
      setRampRatioInput('10');
      setRampPercentInput('10');
    } else if (preset === '1:8') {
      setRampMode('ratio');
      setRampRatioInput('8');
      setRampPercentInput('12.5');
    } else if (preset === '2%') {
      setRampMode('percent');
      setRampPercentInput('2');
      setRampRatioInput('50');
    }
  };

  const blondelColors = {
    ideal: 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300',
    acceptable: 'border-amber-500/40 bg-amber-500/12 text-amber-300',
    uncomfortable: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  };

  const blondelLabel =
    stairSol.blondelStatus === 'ideal'
      ? t.engineering.stairs.blondelIdeal
      : stairSol.blondelStatus === 'acceptable'
        ? t.engineering.stairs.blondelAcceptable
        : t.engineering.stairs.blondelUncomfortable;

  return (
    <div
      data-testid="stairs-ramps-page"
      className="mx-auto flex h-full w-full max-w-6xl flex-col gap-2.5 p-3 sm:p-4 max-md:landscape:gap-1.5 max-md:landscape:p-2"
    >
      {/* Dedicated Top Bar with Back Button + Title */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 max-md:landscape:py-1 shrink-0">
        <button
          type="button"
          onClick={onBack}
          data-testid="stairs-back-btn"
          className="flex min-h-[36px] max-md:landscape:min-h-[30px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 max-md:landscape:py-1 text-xs font-bold text-[var(--text-primary)] hover:border-[#7C3AED] transition"
        >
          {isRtl ? <ArrowRight className="h-4 w-4 text-[#A78BFA]" /> : <ArrowLeft className="h-4 w-4 text-[#A78BFA]" />}
          <span>{t.engineering.back}</span>
        </button>

        <h1 className="truncate text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
          {t.engineering.cards.stairsTitle}
        </h1>

        <div className="w-16 hidden sm:block" aria-hidden="true" />
      </div>

      {/* 2 Segmented Tabs: Stairs | Ramps */}
      <div
        role="tablist"
        aria-label="Stairs and Ramps"
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 max-md:landscape:p-1 shrink-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'stairs'}
          data-testid="tab-stairs"
          onClick={() => setSubTab('stairs')}
          className={`min-h-[38px] max-md:landscape:min-h-[30px] rounded-xl px-3 py-1.5 max-md:landscape:py-1 text-xs sm:text-sm font-bold transition ${
            subTab === 'stairs'
              ? 'bg-[#7C3AED] text-white shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t.engineering.stairs.tabStairs}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'ramps'}
          data-testid="tab-ramps"
          onClick={() => setSubTab('ramps')}
          className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold transition ${
            subTab === 'ramps'
              ? 'bg-[#7C3AED] text-white shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t.engineering.stairs.tabRamps}
        </button>
      </div>

      {/* Main Content Area (scrolls smoothly on portrait; side-by-side on desktop & landscape) */}
      <div className="flex-1 min-h-0 overflow-y-auto scroll-region pb-2">
        {subTab === 'stairs' ? (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            {/* LEFT/START COLUMN: Inputs, Presets & Steppers */}
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-4 lg:col-span-5 landscape:col-span-5">
              {/* Floor Height + Unit Toggle */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="stair-floor-height"
                    className="text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    {t.engineering.stairs.floorHeight}
                  </label>
                  <div dir="ltr" className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] p-0.5">
                    {(['m', 'cm'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => {
                          if (u === heightUnit) return;
                          const cur = Number(heightInput);
                          if (Number.isFinite(cur) && cur > 0) {
                            setHeightInput(u === 'cm' ? String(Math.round(cur * 100)) : (cur / 100).toFixed(2));
                          }
                          setHeightUnit(u);
                        }}
                        className={`math-ltr rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                          heightUnit === u ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="stair-floor-height"
                  type="text"
                  dir="ltr"
                  inputMode="decimal"
                  autoComplete="off"
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-lg font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                />
              </div>

              {/* Layout Type (Straight, L, U) */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.engineering.stairs.layoutType}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'straight', label: t.engineering.stairs.layoutStraight },
                      { id: 'L', label: t.engineering.stairs.layoutL },
                      { id: 'U', label: t.engineering.stairs.layoutU },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLayout(item.id)}
                      className={`min-h-[36px] rounded-xl border px-2 py-1 text-[11px] font-bold transition ${
                        layout === item.id
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Slab Thickness & Optional Landing Width */}
              <div className={`grid gap-2 ${layout === 'straight' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    {t.engineering.stairs.slabThickness}
                  </span>
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="decimal"
                    autoComplete="off"
                    value={slabThickness}
                    onChange={(e) => setSlabThickness(e.target.value)}
                    className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                </label>

                {layout !== 'straight' && (
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {t.engineering.stairs.landingWidth}
                    </span>
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="decimal"
                      autoComplete="off"
                      value={landingWidth}
                      onChange={(e) => setLandingWidth(e.target.value)}
                      className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                    />
                  </label>
                )}
              </div>

              {/* 3 Smart Instant Presets */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.engineering.stairs.presetsTitle}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'comfort', label: t.engineering.stairs.presetComfort },
                      { id: 'standard', label: t.engineering.stairs.presetStandard },
                      { id: 'compact', label: t.engineering.stairs.presetCompact },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      data-testid={`stair-preset-${p.id}`}
                      onClick={() => selectPreset(p.id)}
                      className={`min-h-[38px] rounded-xl border px-2 py-1.5 text-[11px] font-bold transition ${
                        activePreset === p.id
                          ? 'border-[#8B5CF6] bg-[#7C3AED]/25 text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Manual Fine-Tune Steppers: Risers N & Tread T */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2.5">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {t.engineering.stairs.risersCount}
                  </div>
                  <div dir="ltr" className="mt-1.5 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      aria-label="Decrease risers"
                      data-testid="risers-minus"
                      onClick={() => stepRisers(-1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-white hover:bg-[#7C3AED]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span data-testid="risers-val" className="math-ltr text-base font-extrabold text-[var(--text-primary)]">
                      {stairSol.risersCount}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase risers"
                      data-testid="risers-plus"
                      onClick={() => stepRisers(1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-white hover:bg-[#7C3AED]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2.5">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {t.engineering.stairs.treadDepth}
                  </div>
                  <div dir="ltr" className="mt-1.5 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      aria-label="Decrease tread depth"
                      data-testid="tread-minus"
                      onClick={() => stepTread(-0.5)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-white hover:bg-[#7C3AED]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span data-testid="tread-val" className="math-ltr text-base font-extrabold text-[var(--text-primary)]">
                      {formatNumber(stairSol.treadCm, 1)}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase tread depth"
                      data-testid="tread-plus"
                      onClick={() => stepTread(0.5)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-white hover:bg-[#7C3AED]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT/END COLUMN: Blondel Badge, KPIs, Blueprint SVG, Smart Bridge */}
            <div className="space-y-3 lg:col-span-7 landscape:col-span-7">
              {/* Blondel Comfort Rule Card */}
              <div
                data-testid="blondel-card"
                className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 ${blondelColors[stairSol.blondelStatus]}`}
              >
                <div className="text-xs font-bold">{t.engineering.stairs.blondelTitle}</div>
                <div className="flex items-center gap-2">
                  <span dir="ltr" className="math-ltr text-base font-extrabold">
                    {formatNumber(stairSol.blondelCm, 2)} cm
                  </span>
                  <span className="rounded-lg bg-black/25 px-2.5 py-1 text-[11px] font-bold">
                    {blondelLabel}
                  </span>
                </div>
              </div>

              {/* Engineering KPI Grid */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t.engineering.stairs.riserLabel}
                  </div>
                  <div dir="ltr" className="math-ltr mt-0.5 text-base font-extrabold text-[var(--text-primary)]">
                    {formatNumber(stairSol.riserCm, 2)} cm
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t.engineering.stairs.treadLabel}
                  </div>
                  <div dir="ltr" className="math-ltr mt-0.5 text-base font-extrabold text-[var(--text-primary)]">
                    {formatNumber(stairSol.treadCm, 1)} cm
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t.engineering.stairs.treadsCount} / {t.engineering.stairs.slopeAngle}
                  </div>
                  <div dir="ltr" className="math-ltr mt-0.5 text-base font-extrabold text-[#A78BFA]">
                    {stairSol.treadsCount} · {formatNumber(stairSol.slopeAngleDeg, 1)}°
                  </div>
                </div>
                <div className="rounded-xl border border-[#7C3AED]/60 bg-[var(--bg-surface)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t.engineering.stairs.totalRun}
                  </div>
                  <div dir="ltr" data-testid="stair-total-run" className="math-ltr mt-0.5 text-base font-extrabold text-white">
                    {formatNumber(stairSol.totalRunM, 2)} m
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-2 rounded-xl border border-[#7C3AED]/60 bg-[var(--bg-surface)] p-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {t.engineering.stairs.minCeilingOpening}
                    </div>
                    <div dir="ltr" data-testid="stair-opening" className="math-ltr mt-0.5 text-base font-extrabold text-[#C4B5FD]">
                      {formatNumber(stairSol.minCeilingOpeningM, 2)} m
                    </div>
                  </div>
                  {layout !== 'straight' && (
                    <div dir="ltr" className="math-ltr text-[11px] text-[var(--text-secondary)] text-end">
                      <div>
                        F1: {stairSol.flight1Risers}R · F2: {stairSol.flight2Risers}R
                      </div>
                      <div>
                        {formatNumber(stairSol.footprintPrimaryM, 2)} × {formatNumber(stairSol.footprintSecondaryM, 2)} m
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Interactive Blueprint SVG */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[#0B0B0E] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#A78BFA]">
                    {t.engineering.stairs.blueprintTitle}
                  </span>
                  <span dir="ltr" className="math-ltr text-[11px] text-[var(--text-muted)]">
                    H = {formatNumber(stairSol.floorHeightM, 2)}m · {stairSol.risersCount}R/{stairSol.treadsCount}T
                  </span>
                </div>

                {(() => {
                  const W = 440;
                  const H = 200;
                  const padL = 42;
                  const padR = 26;
                  const padT = 26;
                  const padB = 34;
                  const drawW = W - padL - padR;
                  const drawH = H - padT - padB;

                  // Draw straight elevation or schematic split-flight + landing
                  const nVis = Math.min(18, stairSol.risersCount);
                  const stepW = (drawW * 0.78) / nVis;
                  const stepH = drawH / nVis;
                  const baseX = padL;
                  const baseY = H - padB;

                  // Polyline points for stepped stair profile
                  const pts: string[] = [`${baseX},${baseY}`];
                  for (let i = 0; i < nVis; i++) {
                    const x0 = baseX + i * stepW;
                    const yTop = baseY - (i + 1) * stepH;
                    const xNext = baseX + (i + 1) * stepW;
                    pts.push(`${x0},${yTop}`);
                    if (i < nVis - 1) {
                      pts.push(`${xNext},${yTop}`);
                    }
                  }
                  const topStairX = baseX + (nVis - 1) * stepW;
                  const topStairY = baseY - nVis * stepH;
                  pts.push(`${W - padR},${topStairY}`);

                  // Upper floor slab & opening edge proportional position
                  const totalRunCmVis = Math.max(1, stairSol.treadsCount * stairSol.treadCm);
                  const openFrac = Math.min(0.95, Math.max(0.25, stairSol.minCeilingOpeningCm / totalRunCmVis));
                  const openingEdgeX = topStairX - openFrac * (topStairX - baseX);
                  const slabH = Math.max(8, Math.min(16, (stairSol.slabThicknessCm / stairSol.floorHeightCm) * drawH));

                  // Ground reference line
                  return (
                    <div dir="ltr" className="w-full">
                      <svg
                        viewBox={`0 0 ${W} ${H}`}
                        className="w-full h-auto max-h-[210px]"
                        aria-label={t.engineering.stairs.blueprintTitle}
                      >
                      {/* Blueprint grid lines */}
                      <defs>
                        <pattern id="bpGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                          <path
                            d="M 20 0 L 0 0 0 20"
                            fill="none"
                            stroke="#1E1E28"
                            strokeWidth="0.7"
                          />
                        </pattern>
                      </defs>
                      <rect x={0} y={0} width={W} height={H} fill="url(#bpGrid)" rx={8} />

                      {/* Ground slab */}
                      <line
                        x1={14}
                        y1={baseY}
                        x2={W - 14}
                        y2={baseY}
                        stroke="#52525B"
                        strokeWidth={1.5}
                      />

                      {/* Left Upper Floor Slab up to opening edge */}
                      <rect
                        x={14}
                        y={topStairY}
                        width={Math.max(20, openingEdgeX - 14)}
                        height={slabH}
                        fill="#7C3AED"
                        fillOpacity={0.22}
                        stroke="#8B5CF6"
                        strokeWidth={1.2}
                      />

                      {/* Right Upper Floor Landing Slab */}
                      <rect
                        x={topStairX}
                        y={topStairY}
                        width={W - 14 - topStairX}
                        height={slabH}
                        fill="#7C3AED"
                        fillOpacity={0.28}
                        stroke="#8B5CF6"
                        strokeWidth={1.2}
                      />

                      {/* Stepped Stair Waist + Nosing Line */}
                      <polyline
                        points={pts.join(' ')}
                        fill="none"
                        stroke="#A78BFA"
                        strokeWidth={2.2}
                        strokeLinejoin="round"
                      />
                      {/* Diagonal waist soffit */}
                      <line
                        x1={baseX + 8}
                        y1={baseY}
                        x2={topStairX}
                        y2={topStairY + slabH}
                        stroke="#7C3AED"
                        strokeWidth={1.3}
                        strokeOpacity={0.75}
                      />

                      {/* Dashed 2.10m Headroom Check Line */}
                      <line
                        x1={openingEdgeX}
                        y1={topStairY + slabH}
                        x2={openingEdgeX}
                        y2={baseY - (1 - openFrac) * drawH}
                        stroke="#34D399"
                        strokeWidth={1.4}
                        strokeDasharray="4 3"
                      />
                      <text
                        x={openingEdgeX - 4}
                        y={(topStairY + slabH + (baseY - (1 - openFrac) * drawH)) / 2}
                        textAnchor="end"
                        fill="#34D399"
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        2.10m
                      </text>

                      {/* Opening width callout */}
                      <line
                        x1={openingEdgeX}
                        y1={topStairY - 9}
                        x2={topStairX}
                        y2={topStairY - 9}
                        stroke="#C4B5FD"
                        strokeWidth={1.2}
                      />
                      <text
                        x={(openingEdgeX + topStairX) / 2}
                        y={topStairY - 13}
                        textAnchor="middle"
                        fill="#E9D5FF"
                        fontSize="9.5"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        Open {formatNumber(stairSol.minCeilingOpeningM, 2)}m
                      </text>

                      {/* Total Run bottom callout */}
                      <line
                        x1={baseX}
                        y1={baseY + 14}
                        x2={topStairX}
                        y2={baseY + 14}
                        stroke="#8B5CF6"
                        strokeWidth={1.2}
                      />
                      <text
                        x={(baseX + topStairX) / 2}
                        y={baseY + 26}
                        textAnchor="middle"
                        fill="#C4B5FD"
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        Run {formatNumber(stairSol.totalRunM, 2)}m · {formatNumber(stairSol.slopeAngleDeg, 1)}°
                      </text>

                      {/* Floor Height callout on right */}
                      <line
                        x1={W - 18}
                        y1={topStairY}
                        x2={W - 18}
                        y2={baseY}
                        stroke="#A78BFA"
                        strokeWidth={1.2}
                      />
                      <text
                        x={W - 22}
                        y={(topStairY + baseY) / 2}
                        textAnchor="end"
                        fill="#E9D5FF"
                        fontSize="9.5"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        H {formatNumber(stairSol.floorHeightM, 2)}m
                      </text>

                      {/* Compact Plan Inset for L / U layouts */}
                      {layout !== 'straight' && (
                        <g transform={`translate(22, ${topStairY + slabH + 8})`}>
                          <rect
                            x={0}
                            y={0}
                            width={68}
                            height={44}
                            rx={4}
                            fill="#141418"
                            stroke="#52525B"
                            strokeWidth={1}
                          />
                          {layout === 'L' ? (
                            <path
                              d="M 10 34 L 10 10 L 54 10"
                              fill="none"
                              stroke="#8B5CF6"
                              strokeWidth={8}
                              strokeLinejoin="miter"
                            />
                          ) : (
                            <path
                              d="M 14 36 L 14 12 L 50 12 L 50 36"
                              fill="none"
                              stroke="#8B5CF6"
                              strokeWidth={7}
                              strokeLinejoin="miter"
                            />
                          )}
                          <text
                            x={34}
                            y={40}
                            textAnchor="middle"
                            fill="#C4B5FD"
                            fontSize="7.5"
                            fontWeight="700"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {layout}-PLAN
                          </text>
                        </g>
                      )}
                    </svg>
                    </div>
                  );
                })()}
              </div>

              {/* Smart Bridge & Quick Save Action Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="bridge-stair-run"
                  onClick={() => sendValueToTab('scale', stairSol.totalRunM, 'm', 'engineering')}
                  className="flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#6D28D9] transition"
                >
                  <Compass className="h-4 w-4" />
                  <span>{t.engineering.stairs.sendRunToScale}</span>
                </button>
                <button
                  type="button"
                  data-testid="bridge-stair-opening"
                  onClick={() =>
                    sendValueToTab('scale', stairSol.minCeilingOpeningM, 'm', 'engineering')
                  }
                  className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3.5 py-2 text-xs font-bold text-[#C4B5FD] hover:bg-[#7C3AED] hover:text-white transition"
                >
                  <Compass className="h-4 w-4" />
                  <span>{t.engineering.stairs.sendOpeningToScale}</span>
                </button>
                <button
                  type="button"
                  data-testid="stairs-save-project"
                  onClick={() =>
                    openSaveSheet({
                      defaultLabel: `${t.engineering.stairs.tabStairs} (${stairSol.risersCount}R)`,
                      valueText: `H=${formatNumber(stairSol.floorHeightM, 2)}m · Run=${formatNumber(stairSol.totalRunM, 2)}m · Open=${formatNumber(stairSol.minCeilingOpeningM, 2)}m · ${stairSol.risersCount}R (${formatNumber(stairSol.riserCm, 2)}×${formatNumber(stairSol.treadCm, 1)}cm)`,
                      numericValue: stairSol.totalRunM,
                      unit: 'm',
                      source: 'stairs',
                    })
                  }
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[#A78BFA] hover:border-[#7C3AED] transition"
                >
                  <BookmarkPlus className="h-4 w-4" />
                  <span>{t.saveToProjectBtn}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* RAMPS & SLOPES SUB-TAB */
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            {/* Controls Column */}
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 landscape:col-span-5">
              {/* International Slope Presets */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.engineering.stairs.rampsPresetsTitle}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: '1:12', label: t.engineering.stairs.ramp12 },
                      { id: '1:10', label: t.engineering.stairs.ramp10 },
                      { id: '1:8', label: t.engineering.stairs.ramp8 },
                      { id: '2%', label: t.engineering.stairs.ramp2pct },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyRampPreset(p.id)}
                      className={`min-h-[38px] rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                        rampPreset === p.id
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Ratio / Grade Input */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setRampMode('ratio');
                      setRampPreset('custom');
                    }}
                    className={`min-h-[34px] rounded-lg px-2 py-1 text-xs font-bold transition ${
                      rampMode === 'ratio' ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {t.engineering.stairs.rampModeRatio}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRampMode('percent');
                      setRampPreset('custom');
                    }}
                    className={`min-h-[34px] rounded-lg px-2 py-1 text-xs font-bold transition ${
                      rampMode === 'percent' ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {t.engineering.stairs.rampModePercent}
                  </button>
                </div>

                {rampMode === 'ratio' ? (
                  <div dir="ltr" className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2">
                    <span className="math-ltr whitespace-nowrap shrink-0 text-sm font-bold text-[var(--text-muted)]">1 :</span>
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="decimal"
                      autoComplete="off"
                      value={rampRatioInput}
                      onChange={(e) => {
                        setRampPreset('custom');
                        setRampRatioInput(e.target.value);
                      }}
                      className="math-ltr w-full bg-transparent text-base font-bold text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div dir="ltr" className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2">
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="decimal"
                      autoComplete="off"
                      value={rampPercentInput}
                      onChange={(e) => {
                        setRampPreset('custom');
                        setRampPercentInput(e.target.value);
                      }}
                      className="math-ltr w-full bg-transparent text-base font-bold text-[var(--text-primary)] focus:outline-none"
                    />
                    <span className="math-ltr whitespace-nowrap shrink-0 text-sm font-bold text-[var(--text-muted)]">%</span>
                  </div>
                )}
              </div>

              {/* Vertical Rise + Unit */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="ramp-rise" className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.engineering.stairs.verticalRise}
                  </label>
                  <div dir="ltr" className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] p-0.5">
                    {(['m', 'cm'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => {
                          if (u === riseUnit) return;
                          const cur = Number(riseInput);
                          if (Number.isFinite(cur) && cur > 0) {
                            setRiseInput(u === 'cm' ? String(Math.round(cur * 100)) : (cur / 100).toFixed(2));
                          }
                          setRiseUnit(u);
                        }}
                        className={`math-ltr rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          riseUnit === u ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="ramp-rise"
                  type="text"
                  dir="ltr"
                  inputMode="decimal"
                  autoComplete="off"
                  value={riseInput}
                  onChange={(e) => setRiseInput(e.target.value)}
                  className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-lg font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
            </div>

            {/* Outputs & Ramp Blueprint SVG */}
            <div className="space-y-3 lg:col-span-7 landscape:col-span-7">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[#7C3AED] bg-[var(--bg-surface)] p-3">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t.engineering.stairs.horizontalLength}
                  </div>
                  <div dir="ltr" data-testid="ramp-horizontal-run" className="math-ltr mt-0.5 text-xl font-extrabold text-white">
                    {formatNumber(rampSol.horizontalRunM, 2)} m
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t.engineering.stairs.inclinedLength}
                  </div>
                  <div dir="ltr" className="math-ltr mt-0.5 text-xl font-extrabold text-[#C4B5FD]">
                    {formatNumber(rampSol.inclinedLengthM, 2)} m
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t.engineering.stairs.slopeAngle}
                  </div>
                  <div dir="ltr" className="math-ltr mt-0.5 text-base font-bold text-[var(--text-primary)]">
                    {formatNumber(rampSol.angleDeg, 2)}°
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t.engineering.stairs.gradePercent}
                  </div>
                  <div dir="ltr" className="math-ltr mt-0.5 text-base font-bold text-[#A78BFA]">
                    {formatNumber(rampSol.gradePercent, 2)}% (1:{formatNumber(rampSol.ratioX, 1)})
                  </div>
                </div>
              </div>

              {/* Accessibility Rest Landing Notice for 1:12 > 9.0 m */}
              {rampSol.needsRestLanding && (
                <div
                  data-testid="ramp-accessibility-notice"
                  className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/12 p-3 text-xs font-semibold text-amber-200"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                  <span>{t.engineering.stairs.accessibilityNotice}</span>
                </div>
              )}

              {/* Live Blueprint SVG Ramp Diagram */}
              <div dir="ltr" className="rounded-2xl border border-[var(--border-subtle)] bg-[#0B0B0E] p-3">
                <svg
                  viewBox="0 0 440 165"
                  className="w-full h-auto max-h-[180px]"
                  aria-label="Ramp Blueprint SVG"
                >
                  <rect x={0} y={0} width={440} height={165} fill="#0B0B0E" rx={8} />
                  {/* Right-triangle ramp profile */}
                  <polygon
                    points="28,128 364,128 364,44"
                    fill="#7C3AED"
                    fillOpacity={0.2}
                    stroke="#8B5CF6"
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                  {/* Angle arc */}
                  <path
                    d="M 88 128 A 60 60 0 0 0 86 113"
                    fill="none"
                    stroke="#34D399"
                    strokeWidth={1.5}
                  />
                  <text
                    x={96}
                    y={121}
                    textAnchor="start"
                    fill="#34D399"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {formatNumber(rampSol.angleDeg, 1)}° ({formatNumber(rampSol.gradePercent, 1)}%)
                  </text>

                  {/* Hypotenuse label */}
                  <text
                    x={190}
                    y={72}
                    textAnchor="middle"
                    transform="rotate(-14 190 72)"
                    fill="#E9D5FF"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    Slope = {formatNumber(rampSol.inclinedLengthM, 2)} m
                  </text>

                  {/* Horizontal run dimension */}
                  <line x1={28} y1={143} x2={364} y2={143} stroke="#A78BFA" strokeWidth={1.2} />
                  <text
                    x={196}
                    y={156}
                    textAnchor="middle"
                    fill="#C4B5FD"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    Horizontal Run = {formatNumber(rampSol.horizontalRunM, 2)} m
                  </text>

                  {/* Vertical rise dimension */}
                  <line x1={376} y1={44} x2={376} y2={128} stroke="#A78BFA" strokeWidth={1.2} />
                  <text
                    x={383}
                    y={90}
                    textAnchor="start"
                    fill="#E9D5FF"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {formatNumber(rampSol.verticalRiseM, 2)}m
                  </text>
                </svg>
              </div>

              {/* Smart Bridge & Quick Save */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="bridge-ramp-run"
                  onClick={() => sendValueToTab('scale', rampSol.horizontalRunM, 'm', 'engineering')}
                  className="flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#6D28D9] transition"
                >
                  <Compass className="h-4 w-4" />
                  <span>{t.engineering.stairs.sendRampToScale}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openSaveSheet({
                      defaultLabel: `${t.engineering.stairs.tabRamps} (1:${formatNumber(rampSol.ratioX, 1)})`,
                      valueText: `Run=${formatNumber(rampSol.horizontalRunM, 2)}m · Rise=${formatNumber(rampSol.verticalRiseM, 2)}m · Slope=${formatNumber(rampSol.inclinedLengthM, 2)}m (${formatNumber(rampSol.gradePercent, 1)}%)`,
                      numericValue: rampSol.horizontalRunM,
                      unit: 'm',
                      source: 'stairs',
                    })
                  }
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[#A78BFA] hover:border-[#7C3AED] transition"
                >
                  <BookmarkPlus className="h-4 w-4" />
                  <span>{t.saveToProjectBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
