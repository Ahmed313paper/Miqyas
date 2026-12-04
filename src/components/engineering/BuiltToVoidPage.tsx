import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Compass,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { NativeInput } from '../ui/NativeInput';
import { getCopy } from '../../utils/i18n';
import { formatNumber } from '../../utils/mathEngine';
import {
  solveBCR,
  solveSetbacks,
  solveSpaceZones,
  SpaceZoneInput,
} from '../../utils/zoningEngine';

interface BuiltToVoidPageProps {
  onBack: () => void;
}

type ZoningTab = 'ratio' | 'setbacks' | 'zones';

const BCR_PRESETS = [40, 50, 60, 65, 70, 75] as const;

export const BuiltToVoidPage: React.FC<BuiltToVoidPageProps> = ({ onBack }) => {
  const { settings, sendValueToTab, openSaveSheet } = useAppBridge();
  const t = getCopy(settings.language);
  const isRtl = settings.language === 'ar';
  const bv = t.engineering.builtToVoid;

  const [subTab, setSubTab] = useState<ZoningTab>('ratio');

  // Sub-tab 1: Direct & Reverse BCR
  const [bcrMode, setBcrMode] = useState<'direct' | 'reverse'>('direct');
  const [landArea, setLandArea] = useState('400');
  const [targetPct, setTargetPct] = useState(60);
  const [builtAreaIn, setBuiltAreaIn] = useState('240');
  const [floors, setFloors] = useState('2');

  const bcrRes = useMemo(
    () =>
      solveBCR({
        mode: bcrMode,
        landAreaM2: Number(landArea),
        targetPct,
        builtAreaInputM2: Number(builtAreaIn),
        floors: Number(floors),
      }),
    [bcrMode, landArea, targetPct, builtAreaIn, floors]
  );

  // Sub-tab 2: Setbacks
  const [plotW, setPlotW] = useState('20');
  const [plotD, setPlotD] = useState('25');
  const [frontS, setFrontS] = useState('4');
  const [rearS, setRearS] = useState('2');
  const [rightS, setRightS] = useState('2');
  const [leftS, setLeftS] = useState('2');

  const setbackRes = useMemo(
    () =>
      solveSetbacks({
        plotWidthM: Number(plotW),
        plotDepthM: Number(plotD),
        frontM: Number(frontS),
        rearM: Number(rearS),
        rightM: Number(rightS),
        leftM: Number(leftS),
      }),
    [plotW, plotD, frontS, rearS, rightS, leftS]
  );

  // Sub-tab 3: Space Allocator
  const [zoneTargetArea, setZoneTargetArea] = useState('240');
  const [zones, setZones] = useState<SpaceZoneInput[]>(() => [
    { id: 'z1', name: isRtl ? 'فضاءات رئيسية' : 'Main Spaces', pct: 60 },
    { id: 'z2', name: isRtl ? 'حركة وممرات' : 'Circulation', pct: 20 },
    { id: 'z3', name: isRtl ? 'خدمات ومرافق' : 'Services & Baths', pct: 15 },
    { id: 'z4', name: isRtl ? 'فراغات إضافية' : 'Auxiliary Spaces', pct: 5 },
  ]);

  const zoneRes = useMemo(
    () => solveSpaceZones(Number(zoneTargetArea), zones),
    [zoneTargetArea, zones]
  );

  const addZone = () => {
    setZones((prev) => [
      ...prev,
      {
        id: `z-${Date.now()}`,
        name: isRtl ? `فضاء ${prev.length + 1}` : `Zone ${prev.length + 1}`,
        pct: 10,
      },
    ]);
  };

  const renderNumInput = (
    label: string,
    val: string,
    onChange: (v: string) => void
  ) => (
    <label className="block space-y-1">
      <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{label}</span>
      <NativeInput
        dir="ltr"
        inputMode="decimal"
        value={val}
        onChange={(e) => onChange(e.target.value)}
        className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-base font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
      />
    </label>
  );

  const statusColors = {
    perfect: 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300',
    under: 'border-amber-500/40 bg-amber-500/12 text-amber-300',
    over: 'border-rose-500/40 bg-rose-500/12 text-rose-300',
  };

  return (
    <div
      data-testid="built-to-void-page"
      className="mx-auto flex h-full w-full max-w-6xl flex-col gap-2.5 p-3 sm:p-4 max-md:landscape:gap-1.5 max-md:landscape:p-2"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 max-md:landscape:py-1 shrink-0">
        <button
          type="button"
          onClick={onBack}
          data-testid="zoning-back-btn"
          className="flex min-h-[36px] max-md:landscape:min-h-[30px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 max-md:landscape:py-1 text-xs font-bold text-[var(--text-primary)] hover:border-[#7C3AED] transition"
        >
          {isRtl ? <ArrowRight className="h-4 w-4 text-[#A78BFA]" /> : <ArrowLeft className="h-4 w-4 text-[#A78BFA]" />}
          <span>{t.engineering.back}</span>
        </button>
        <h1 className="truncate text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
          {t.engineering.cards.ratiosTitle}
        </h1>
        <div className="w-16 hidden sm:block" aria-hidden="true" />
      </div>

      {/* 3 Segmented Tabs */}
      <div
        role="tablist"
        className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 max-md:landscape:p-1 shrink-0"
      >
        {(
          [
            { id: 'ratio', label: bv.tabRatio },
            { id: 'setbacks', label: bv.tabSetbacks },
            { id: 'zones', label: bv.tabZones },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subTab === tab.id}
            data-testid={`zoning-tab-${tab.id}`}
            onClick={() => setSubTab(tab.id)}
            className={`min-h-[36px] max-md:landscape:min-h-[30px] rounded-xl px-2 py-1 text-xs sm:text-sm font-bold ${
              subTab === tab.id
                ? 'bg-[#7C3AED] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto scroll-region pb-2">
        {/* SUB-TAB 1: BUILT RATIO */}
        {subTab === 'ratio' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 landscape:col-span-5">
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1">
                <button
                  type="button"
                  onClick={() => setBcrMode('direct')}
                  className={`min-h-[34px] rounded-lg px-2 py-1 text-xs font-bold ${
                    bcrMode === 'direct' ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {bv.modeDirect}
                </button>
                <button
                  type="button"
                  onClick={() => setBcrMode('reverse')}
                  className={`min-h-[34px] rounded-lg px-2 py-1 text-xs font-bold ${
                    bcrMode === 'reverse' ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {bv.modeReverse}
                </button>
              </div>

              {renderNumInput(bv.landArea, landArea, setLandArea)}

              {bcrMode === 'direct' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">{bv.targetBcr}</span>
                    <span dir="ltr" className="math-ltr font-extrabold text-[#A78BFA]">
                      {targetPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={95}
                    step={1}
                    value={targetPct}
                    onChange={(e) => setTargetPct(Number(e.target.value))}
                    className="w-full accent-[#7C3AED]"
                  />
                  <div dir="ltr" className="grid grid-cols-6 gap-1">
                    {BCR_PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setTargetPct(p)}
                        className={`math-ltr min-h-[32px] rounded-lg border text-[11px] font-bold ${
                          targetPct === p
                            ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {p}%
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                renderNumInput(bv.builtAreaInput, builtAreaIn, setBuiltAreaIn)
              )}

              {renderNumInput(bv.floorsCount, floors, setFloors)}
            </div>

            <div className="space-y-3 lg:col-span-7 landscape:col-span-7">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl border border-[#7C3AED] bg-[var(--bg-surface)] p-3.5">
                  <div className="text-xs text-[var(--text-muted)]">{bv.builtAreaResult}</div>
                  <div dir="ltr" data-testid="bcr-built-area" className="math-ltr mt-1 text-2xl font-extrabold text-white">
                    {formatNumber(bcrRes.builtAreaM2, settings.decimals)} m²
                  </div>
                  <div dir="ltr" className="math-ltr text-xs font-bold text-[#A78BFA]">
                    {formatNumber(bcrRes.builtPct, 1)}%
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                  <div className="text-xs text-[var(--text-muted)]">{bv.voidAreaResult}</div>
                  <div dir="ltr" className="math-ltr mt-1 text-2xl font-extrabold text-[var(--text-secondary)]">
                    {formatNumber(bcrRes.voidAreaM2, settings.decimals)} m²
                  </div>
                  <div dir="ltr" className="math-ltr text-xs font-bold text-[var(--text-muted)]">
                    {formatNumber(bcrRes.voidPct, 1)}%
                  </div>
                </div>
              </div>

              {/* Stacked Visual Bar */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
                <div className="flex h-7 w-full overflow-hidden rounded-xl bg-[#27272A]">
                  <div
                    className="flex items-center justify-center bg-[#7C3AED] text-[11px] font-extrabold text-white transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, bcrRes.builtPct))}%` }}
                  >
                    <span dir="ltr" className="math-ltr px-1">
                      {formatNumber(bcrRes.builtPct, 0)}%
                    </span>
                  </div>
                  <div className="flex flex-1 items-center justify-center text-[11px] font-bold text-zinc-300">
                    <span dir="ltr" className="math-ltr px-1">
                      {formatNumber(bcrRes.voidPct, 0)}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2.5">
                    <div className="text-[var(--text-muted)]">{bv.gfaLabel}</div>
                    <div dir="ltr" className="math-ltr mt-0.5 text-base font-extrabold text-white">
                      {formatNumber(bcrRes.gfaM2, settings.decimals)} m²
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2.5">
                    <div className="text-[var(--text-muted)]">{bv.farLabel}</div>
                    <div dir="ltr" className="math-ltr mt-0.5 text-base font-extrabold text-[#A78BFA]">
                      {formatNumber(bcrRes.far, 2)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!bcrRes.valid}
                  onClick={() =>
                    sendValueToTab('scale', bcrRes.builtAreaM2, 'm2', 'zoning', 'area')
                  }
                  className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9] disabled:opacity-40"
                >
                  <Compass className="h-4 w-4" />
                  <span>{bv.sendAreaToScale}</span>
                </button>
                <button
                  type="button"
                  disabled={!bcrRes.valid}
                  onClick={() =>
                    openSaveSheet({
                      defaultLabel: bv.builtAreaResult,
                      valueText: `${formatNumber(bcrRes.builtAreaM2, settings.decimals)} m² (${formatNumber(bcrRes.builtPct, 1)}% · FAR ${formatNumber(bcrRes.far, 2)})`,
                      numericValue: bcrRes.builtAreaM2,
                      unit: 'm²',
                      source: 'zoning',
                    })
                  }
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[#A78BFA] hover:border-[#7C3AED] disabled:opacity-40"
                >
                  <BookmarkPlus className="h-4 w-4" />
                  <span>{t.saveToProjectBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 2: SETBACKS & LIVE PLOT PLAN */}
        {subTab === 'setbacks' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 landscape:col-span-5">
              <div className="grid grid-cols-2 gap-2">
                {renderNumInput(bv.plotWidth, plotW, setPlotW)}
                {renderNumInput(bv.plotDepth, plotD, setPlotD)}
                {renderNumInput(bv.frontSetback, frontS, setFrontS)}
                {renderNumInput(bv.rearSetback, rearS, setRearS)}
                {renderNumInput(bv.rightSetback, rightS, setRightS)}
                {renderNumInput(bv.leftSetback, leftS, setLeftS)}
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7 landscape:col-span-7">
              {!setbackRes.valid && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/12 p-3 text-xs font-bold text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{bv.setbacksExceed}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl border border-[#7C3AED] bg-[var(--bg-surface)] p-3">
                  <div className="text-[11px] text-[var(--text-muted)]">{bv.netBuildableArea}</div>
                  <div dir="ltr" data-testid="setbacks-net-area" className="math-ltr mt-0.5 text-xl font-extrabold text-white">
                    {formatNumber(setbackRes.netBuildableAreaM2, settings.decimals)} m²
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <div className="text-[11px] text-[var(--text-muted)]">{bv.netDimensions}</div>
                  <div dir="ltr" className="math-ltr mt-0.5 text-xl font-extrabold text-[#C4B5FD]">
                    {formatNumber(setbackRes.netWidthM, 2)} × {formatNumber(setbackRes.netDepthM, 2)} m
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs">
                  <div className="text-[var(--text-muted)]">{bv.setbackVoidArea}</div>
                  <div dir="ltr" className="math-ltr mt-0.5 text-sm font-bold text-white">
                    {formatNumber(setbackRes.setbackVoidAreaM2, settings.decimals)} m²
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs">
                  <div className="text-[var(--text-muted)]">{bv.effectiveCoverage}</div>
                  <div dir="ltr" className="math-ltr mt-0.5 text-sm font-bold text-[#A78BFA]">
                    {formatNumber(setbackRes.coveragePct, 1)}%
                  </div>
                </div>
              </div>

              {/* Live Blueprint SVG Plot Plan */}
              <div dir="ltr" className="rounded-2xl border border-[var(--border-subtle)] bg-[#0B0B0E] p-3">
                {(() => {
                  const maxW = 280;
                  const maxH = 145;
                  const pw = Math.max(1, setbackRes.plotWidthM || 20);
                  const pd = Math.max(1, setbackRes.plotDepthM || 25);
                  const scale = Math.min(maxW / pw, maxH / pd);
                  const boxW = pw * scale;
                  const boxH = pd * scale;
                  const x0 = (400 - boxW) / 2;
                  const y0 = (175 - boxH) / 2;

                  const lf = Math.max(0, Number(leftS) || 0) * scale;
                  const rt = Math.max(0, Number(rightS) || 0) * scale;
                  const rr = Math.max(0, Number(rearS) || 0) * scale;
                  const fr = Math.max(0, Number(frontS) || 0) * scale;
                  const innerW = Math.max(0, boxW - lf - rt);
                  const innerH = Math.max(0, boxH - rr - fr);

                  return (
                    <svg viewBox="0 0 400 175" className="w-full h-auto max-h-[185px]" aria-label="Plot Setback Plan SVG">
                      <rect x={0} y={0} width={400} height={175} fill="#0B0B0E" rx={8} />
                      {/* Outer Plot */}
                      <rect x={x0} y={y0} width={boxW} height={boxH} fill="#141418" stroke="#71717A" strokeWidth={1.5} />
                      {/* Setback Dashed & Shaded Building Footprint */}
                      {setbackRes.valid && innerW > 0 && innerH > 0 && (
                        <rect
                          x={x0 + lf}
                          y={y0 + rr}
                          width={innerW}
                          height={innerH}
                          fill="#7C3AED"
                          fillOpacity={0.32}
                          stroke="#8B5CF6"
                          strokeWidth={1.8}
                          strokeDasharray="4 2"
                        />
                      )}
                      <text x={200} y={y0 - 4} textAnchor="middle" fill="#A1A1AA" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        Rear {rearS}m · Plot {pw}m
                      </text>
                      <text x={200} y={y0 + boxH + 12} textAnchor="middle" fill="#34D399" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        Front Setback {frontS}m
                      </text>
                      <text x={x0 - 6} y={y0 + boxH / 2} textAnchor="end" fill="#C4B5FD" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        L:{leftS}m
                      </text>
                      <text x={x0 + boxW + 6} y={y0 + boxH / 2} textAnchor="start" fill="#C4B5FD" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        R:{rightS}m
                      </text>
                      {setbackRes.valid && (
                        <text x={x0 + lf + innerW / 2} y={y0 + rr + innerH / 2 + 3} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                          {formatNumber(setbackRes.netWidthM, 1)}×{formatNumber(setbackRes.netDepthM, 1)}m
                        </text>
                      )}
                    </svg>
                  );
                })()}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!setbackRes.valid}
                  onClick={() =>
                    sendValueToTab('scale', setbackRes.netBuildableAreaM2, 'm2', 'zoning', 'area')
                  }
                  className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9] disabled:opacity-40"
                >
                  <Compass className="h-4 w-4" />
                  <span>{bv.sendAreaToScale}</span>
                </button>
                <button
                  type="button"
                  disabled={!setbackRes.valid}
                  onClick={() =>
                    openSaveSheet({
                      defaultLabel: bv.netBuildableArea,
                      valueText: `${formatNumber(setbackRes.netBuildableAreaM2, settings.decimals)} m² (${formatNumber(setbackRes.netWidthM, 2)}×${formatNumber(setbackRes.netDepthM, 2)} m)`,
                      numericValue: setbackRes.netBuildableAreaM2,
                      unit: 'm²',
                      source: 'zoning',
                    })
                  }
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[#A78BFA] hover:border-[#7C3AED] disabled:opacity-40"
                >
                  <BookmarkPlus className="h-4 w-4" />
                  <span>{t.saveToProjectBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: SPACE ALLOCATOR */}
        {subTab === 'zones' && (
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="flex-1 min-w-[200px]">
                {renderNumInput(bv.targetTotalArea, zoneTargetArea, setZoneTargetArea)}
              </div>
              <button
                type="button"
                onClick={() => setZoneTargetArea(String(bcrRes.builtAreaM2))}
                className="min-h-[40px] rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3.5 py-2 text-xs font-bold text-[#C4B5FD] hover:bg-[#7C3AED] hover:text-white"
              >
                {bv.fillFromBcr}
              </button>
              <div
                data-testid="zones-total-badge"
                className={`min-h-[40px] flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${statusColors[zoneRes.status]}`}
              >
                <span>{bv.totalPctLabel}:</span>
                <span dir="ltr" className="math-ltr text-sm font-extrabold">
                  {formatNumber(zoneRes.totalPct, 1)}%
                </span>
                <span>
                  (
                  {zoneRes.status === 'perfect'
                    ? bv.perfect100
                    : zoneRes.status === 'over'
                      ? bv.overLimit
                      : `${bv.remainingArea}: ${formatNumber(zoneRes.remainingAreaM2, 1)} m²`}
                  )
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {zoneRes.zones.map((z) => (
                <div
                  key={z.id}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2.5"
                >
                  <NativeInput
                    inputMode="text"
                    numeric={false}
                    value={z.name}
                    placeholder={bv.zoneNamePlaceholder}
                    onChange={(e) =>
                      setZones((prev) =>
                        prev.map((item) =>
                          item.id === z.id ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    className="col-span-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />

                  <div dir="ltr" className="col-span-3 flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5">
                    <NativeInput
                      dir="ltr"
                      inputMode="decimal"
                      value={String(z.pct)}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setZones((prev) =>
                          prev.map((item) =>
                            item.id === z.id ? { ...item, pct: Number.isFinite(v) ? v : 0 } : item
                          )
                        );
                      }}
                      className="math-ltr w-full bg-transparent text-center text-xs font-bold text-white focus:outline-none"
                    />
                    <span className="math-ltr text-xs font-bold text-[var(--text-muted)]">%</span>
                  </div>

                  <div dir="ltr" className="math-ltr col-span-3 text-end text-sm font-extrabold text-[#A78BFA]">
                    {formatNumber(z.areaM2, settings.decimals)} m²
                  </div>

                  <button
                    type="button"
                    aria-label="Delete zone"
                    onClick={() => setZones((prev) => prev.filter((item) => item.id !== z.id))}
                    className="col-span-1 flex h-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={addZone}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9]"
              >
                <Plus className="h-4 w-4" />
                <span>{bv.addZone}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openSaveSheet({
                    defaultLabel: bv.tabZones,
                    valueText: zoneRes.zones
                      .map((z) => `${z.name}: ${formatNumber(z.areaM2, 1)} m² (${z.pct}%)`)
                      .join(' | '),
                    numericValue: Number(zoneTargetArea) || 0,
                    unit: 'm²',
                    source: 'zoning',
                  })
                }
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-input)] px-3.5 py-2 text-xs font-bold text-[#A78BFA] hover:border-[#7C3AED]"
              >
                <BookmarkPlus className="h-4 w-4" />
                <span>{t.saveToProjectBtn}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
