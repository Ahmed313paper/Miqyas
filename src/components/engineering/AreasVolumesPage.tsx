import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookmarkPlus, Check, Compass, Copy } from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { NativeInput } from '../ui/NativeInput';
import {
  Shape2DId,
  Solid3DId,
  solveIrregularQuad,
  solveShape2D,
  solveSolid3D,
} from '../../utils/geometryEngine';
import { getCopy } from '../../utils/i18n';
import { formatNumber } from '../../utils/mathEngine';
import { AreaScaleUnit, LinearScaleUnit } from '../../utils/scaleEngine';

interface AreasVolumesPageProps {
  onBack: () => void;
}

type GeoTab = '2d' | 'irregular' | '3d';
type LengthUnit = 'm' | 'cm' | 'mm' | 'ft';

const LENGTH_UNITS: LengthUnit[] = ['m', 'cm', 'mm', 'ft'];
const LENGTH_TO_M: Record<LengthUnit, number> = { m: 1, cm: 0.01, mm: 0.001, ft: 0.3048 };
const AREA_UNIT_MAP: Record<LengthUnit, AreaScaleUnit> = {
  m: 'm2',
  cm: 'cm2',
  mm: 'mm2',
  ft: 'ft2',
};

export const AreasVolumesPage: React.FC<AreasVolumesPageProps> = ({ onBack }) => {
  const { settings, sendValueToTab, openSaveSheet, showToast } = useAppBridge();
  const t = getCopy(settings.language);
  const isRtl = settings.language === 'ar';
  const av = t.engineering.areasVolumes;

  const [subTab, setSubTab] = useState<GeoTab>('2d');
  const [unit, setUnit] = useState<LengthUnit>('m');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 2D State
  const [shape2D, setShape2D] = useState<Shape2DId>('rectangle');
  const [s2a, setS2a] = useState('12');
  const [s2b, setS2b] = useState('8');
  const [s2c, setS2c] = useState('10');
  const [s2h, setS2h] = useState('6');
  const [s2r, setS2r] = useState('5');
  const [s2theta, setS2theta] = useState('90');
  const [s2n, setS2n] = useState('6');
  const [s2s, setS2s] = useState('4');

  // Irregular 4-Sided Plot State (always m for land + Donum)
  const [qA, setQA] = useState('50');
  const [qB, setQB] = useState('50');
  const [qC, setQC] = useState('50');
  const [qD, setQD] = useState('50');
  const [qE, setQE] = useState('70.71');

  // 3D State
  const [solid3D, setSolid3D] = useState<Solid3DId>('prism');
  const [d3a, setD3a] = useState('4');
  const [d3b, setD3b] = useState('3');
  const [d3h, setD3h] = useState('3');
  const [d3r, setD3r] = useState('2');

  const res2D = useMemo(
    () =>
      solveShape2D(shape2D, {
        a: Number(s2a),
        b: Number(s2b),
        c: Number(s2c),
        h: Number(s2h),
        r: Number(s2r),
        theta: Number(s2theta),
        n: Number(s2n),
        s: Number(s2s),
      }),
    [shape2D, s2a, s2b, s2c, s2h, s2r, s2theta, s2n, s2s]
  );

  const resIrregular = useMemo(
    () => solveIrregularQuad(Number(qA), Number(qB), Number(qC), Number(qD), Number(qE)),
    [qA, qB, qC, qD, qE]
  );

  const res3D = useMemo(
    () =>
      solveSolid3D(solid3D, {
        a: Number(d3a),
        b: Number(d3b),
        h: Number(d3h),
        r: Number(d3r),
      }),
    [solid3D, d3a, d3b, d3h, d3r]
  );

  const handleCopy = (key: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(key);
    showToast(t.copiedToast);
    window.setTimeout(() => setCopiedKey((p) => (p === key ? null : p)), 1300);
  };

  const shapes2DList: { id: Shape2DId; label: string }[] = [
    { id: 'rectangle', label: av.shapes.rectangle },
    { id: 'square', label: av.shapes.square },
    { id: 'circle', label: av.shapes.circle },
    { id: 'sector', label: av.shapes.sector },
    { id: 'triangle-bh', label: av.shapes.triangleBh },
    { id: 'triangle-sss', label: av.shapes.triangleSss },
    { id: 'trapezoid', label: av.shapes.trapezoid },
    { id: 'polygon', label: av.shapes.polygon },
  ];

  const solids3DList: { id: Solid3DId; label: string }[] = [
    { id: 'cube', label: av.solids.cube },
    { id: 'prism', label: av.solids.prism },
    { id: 'cylinder', label: av.solids.cylinder },
    { id: 'cone', label: av.solids.cone },
    { id: 'sphere', label: av.solids.sphere },
    { id: 'pyramid', label: av.solids.pyramid },
  ];

  const areaUnitSym = `${unit}²`;
  const volUnitSym = `${unit}³`;

  const renderField = (label: string, val: string, setVal: (s: string) => void) => (
    <label className="block space-y-1">
      <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{label}</span>
      <NativeInput
        dir="ltr"
        inputMode="decimal"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-base font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
      />
    </label>
  );

  return (
    <div
      data-testid="areas-volumes-page"
      className="mx-auto flex h-full w-full max-w-6xl flex-col gap-2.5 p-3 sm:p-4 max-md:landscape:gap-1.5 max-md:landscape:p-2"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 max-md:landscape:py-1 shrink-0">
        <button
          type="button"
          onClick={onBack}
          data-testid="areas-back-btn"
          className="flex min-h-[36px] max-md:landscape:min-h-[30px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 max-md:landscape:py-1 text-xs font-bold text-[var(--text-primary)] hover:border-[#7C3AED] transition"
        >
          {isRtl ? <ArrowRight className="h-4 w-4 text-[#A78BFA]" /> : <ArrowLeft className="h-4 w-4 text-[#A78BFA]" />}
          <span>{t.engineering.back}</span>
        </button>
        <h1 className="truncate text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
          {t.engineering.cards.areasTitle}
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
            { id: '2d', label: av.tab2d },
            { id: 'irregular', label: av.tabIrregular },
            { id: '3d', label: av.tab3d },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subTab === tab.id}
            data-testid={`areas-tab-${tab.id}`}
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

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-auto scroll-region pb-2">
        {/* SUB-TAB 1: 2D SHAPES */}
        {subTab === '2d' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            {/* Inputs */}
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-4 lg:col-span-5 landscape:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {av.unitLabel}
                </span>
                <div dir="ltr" className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] p-0.5">
                  {LENGTH_UNITS.map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnit(u)}
                      className={`math-ltr rounded-md px-2.5 py-0.5 text-xs font-bold ${
                        unit === u ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {shapes2DList.map((sh) => (
                  <button
                    key={sh.id}
                    type="button"
                    data-testid={`shape-2d-${sh.id}`}
                    onClick={() => setShape2D(sh.id)}
                    className={`min-h-[36px] rounded-xl border px-2 py-1 text-[11px] font-bold transition ${
                      shape2D === sh.id
                        ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {sh.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(shape2D === 'rectangle' ||
                  shape2D === 'square' ||
                  shape2D === 'triangle-sss' ||
                  shape2D === 'trapezoid') &&
                  renderField(av.sideA, s2a, setS2a)}
                {(shape2D === 'rectangle' ||
                  shape2D === 'triangle-bh' ||
                  shape2D === 'triangle-sss' ||
                  shape2D === 'trapezoid') &&
                  renderField(av.sideB, s2b, setS2b)}
                {shape2D === 'triangle-sss' && renderField(av.sideC, s2c, setS2c)}
                {(shape2D === 'triangle-bh' || shape2D === 'trapezoid') &&
                  renderField(av.heightH, s2h, setS2h)}
                {(shape2D === 'circle' || shape2D === 'sector') &&
                  renderField(av.radiusR, s2r, setS2r)}
                {shape2D === 'sector' && renderField(av.angleTheta, s2theta, setS2theta)}
                {shape2D === 'polygon' && (
                  <>
                    {renderField(av.sidesCountN, s2n, setS2n)}
                    {renderField(av.sideLenS, s2s, setS2s)}
                  </>
                )}
              </div>
            </div>

            {/* Results & SVG Blueprint */}
            <div className="space-y-3 lg:col-span-7 landscape:col-span-7">
              {!res2D.valid ? (
                <div className="rounded-2xl border border-rose-500/40 bg-rose-500/12 p-4 text-xs font-bold text-rose-300">
                  {av.invalidTriangle}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-2xl border border-[#7C3AED] bg-[var(--bg-surface)] p-3.5">
                      <div className="text-xs text-[var(--text-muted)]">{av.areaLabel}</div>
                      <div dir="ltr" data-testid="geo-2d-area" className="math-ltr mt-1 text-2xl font-extrabold text-white">
                        {formatNumber(res2D.area, settings.decimals)} {areaUnitSym}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                      <div className="text-xs text-[var(--text-muted)]">{av.perimeterLabel}</div>
                      <div dir="ltr" className="math-ltr mt-1 text-2xl font-extrabold text-[#C4B5FD]">
                        {formatNumber(res2D.perimeter, settings.decimals)} {unit}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3.5 py-2 text-xs">
                    <span className="font-semibold text-[#C4B5FD]">{av.formulaLabel}</span>
                    <span dir="ltr" className="math-ltr font-bold text-white">
                      {res2D.formula}
                    </span>
                  </div>
                </>
              )}

              {/* Live 2D Blueprint SVG */}
              <div dir="ltr" className="rounded-2xl border border-[var(--border-subtle)] bg-[#0B0B0E] p-3">
                <svg viewBox="0 0 400 155" className="w-full h-auto max-h-[175px]" aria-label="2D Shape Blueprint">
                  <rect x={0} y={0} width={400} height={155} fill="#0B0B0E" rx={8} />
                  {shape2D === 'rectangle' && (
                    <g>
                      <rect x={95} y={32} width={210} height={90} fill="#7C3AED" fillOpacity={0.22} stroke="#8B5CF6" strokeWidth={2} />
                      <text x={200} y={24} textAnchor="middle" fill="#E9D5FF" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">a = {s2a} {unit}</text>
                      <text x={315} y={80} textAnchor="start" fill="#C4B5FD" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">b = {s2b} {unit}</text>
                    </g>
                  )}
                  {shape2D === 'square' && (
                    <g>
                      <rect x={145} y={24} width={110} height={110} fill="#7C3AED" fillOpacity={0.22} stroke="#8B5CF6" strokeWidth={2} />
                      <text x={200} y={16} textAnchor="middle" fill="#E9D5FF" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">a = {s2a} {unit}</text>
                    </g>
                  )}
                  {shape2D === 'circle' && (
                    <g>
                      <circle cx={200} cy={78} r={54} fill="#7C3AED" fillOpacity={0.22} stroke="#8B5CF6" strokeWidth={2} />
                      <line x1={200} y1={78} x2={254} y2={78} stroke="#34D399" strokeWidth={1.6} />
                      <text x={227} y={71} textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">r = {s2r}</text>
                    </g>
                  )}
                  {shape2D === 'sector' && (
                    <g>
                      <path d="M 170 115 L 270 115 A 100 100 0 0 0 215 26 Z" fill="#7C3AED" fillOpacity={0.26} stroke="#8B5CF6" strokeWidth={2} />
                      <text x={222} y={132} textAnchor="middle" fill="#E9D5FF" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">r = {s2r} {unit}</text>
                      <text x={204} y={96} textAnchor="start" fill="#34D399" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">θ = {s2theta}°</text>
                    </g>
                  )}
                  {(shape2D === 'triangle-bh' || shape2D === 'triangle-sss') && (
                    <g>
                      <polygon points="95,126 305,126 215,28" fill="#7C3AED" fillOpacity={0.22} stroke="#8B5CF6" strokeWidth={2} />
                      {shape2D === 'triangle-bh' ? (
                        <>
                          <line x1={215} y1={28} x2={215} y2={126} stroke="#34D399" strokeWidth={1.4} strokeDasharray="4 3" />
                          <text x={223} y={82} fill="#34D399" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">h={s2h}</text>
                          <text x={200} y={144} textAnchor="middle" fill="#E9D5FF" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">b = {s2b} {unit}</text>
                        </>
                      ) : (
                        <>
                          <text x={144} y={72} textAnchor="end" fill="#E9D5FF" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">a={s2a}</text>
                          <text x={270} y={72} textAnchor="start" fill="#E9D5FF" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">c={s2c}</text>
                          <text x={200} y={144} textAnchor="middle" fill="#C4B5FD" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">b={s2b}</text>
                        </>
                      )}
                    </g>
                  )}
                  {shape2D === 'trapezoid' && (
                    <g>
                      <polygon points="130,34 270,34 315,122 85,122" fill="#7C3AED" fillOpacity={0.22} stroke="#8B5CF6" strokeWidth={2} />
                      <line x1={200} y1={34} x2={200} y2={122} stroke="#34D399" strokeWidth={1.3} strokeDasharray="4 3" />
                      <text x={200} y={24} textAnchor="middle" fill="#E9D5FF" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">a = {s2a}</text>
                      <text x={200} y={140} textAnchor="middle" fill="#C4B5FD" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">b = {s2b}</text>
                      <text x={208} y={82} fill="#34D399" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">h = {s2h}</text>
                    </g>
                  )}
                  {shape2D === 'polygon' && (
                    <g>
                      <polygon points="200,24 252,51 252,105 200,132 148,105 148,51" fill="#7C3AED" fillOpacity={0.22} stroke="#8B5CF6" strokeWidth={2} />
                      <text x={200} y={82} textAnchor="middle" fill="#E9D5FF" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">n={s2n} · s={s2s}{unit}</text>
                    </g>
                  )}
                </svg>
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!res2D.valid}
                  onClick={() => handleCopy('2d', formatNumber(res2D.area, settings.decimals))}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] disabled:opacity-40"
                >
                  {copiedKey === '2d' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  <span>{av.copyResult}</span>
                </button>
                <button
                  type="button"
                  disabled={!res2D.valid}
                  data-testid="areas-send-area-scale"
                  onClick={() =>
                    sendValueToTab('scale', res2D.area, AREA_UNIT_MAP[unit], 'areas', 'area')
                  }
                  className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#6D28D9] disabled:opacity-40"
                >
                  <Compass className="h-4 w-4" />
                  <span>{av.sendAreaToScale}</span>
                </button>
                <button
                  type="button"
                  disabled={!res2D.valid}
                  onClick={() =>
                    sendValueToTab('scale', res2D.perimeter, unit as LinearScaleUnit, 'areas', 'linear')
                  }
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3 py-2 text-xs font-bold text-[#C4B5FD] disabled:opacity-40"
                >
                  <Compass className="h-4 w-4" />
                  <span>{av.sendLengthToScale}</span>
                </button>
                <button
                  type="button"
                  disabled={!res2D.valid}
                  data-testid="areas-save-project"
                  onClick={() =>
                    openSaveSheet({
                      defaultLabel: shapes2DList.find((x) => x.id === shape2D)?.label || '2D Area',
                      valueText: `${formatNumber(res2D.area, settings.decimals)} ${areaUnitSym}`,
                      numericValue: res2D.area,
                      unit: areaUnitSym,
                      source: 'areas',
                    })
                  }
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold text-[#A78BFA] hover:border-[#7C3AED] disabled:opacity-40"
                >
                  <BookmarkPlus className="h-4 w-4" />
                  <span>{t.saveToProjectBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 2: IRREGULAR 4-SIDED PLOT (TRIANGULATION + IRAQI DONUM) */}
        {subTab === 'irregular' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 landscape:col-span-5">
              <div className="grid grid-cols-2 gap-2">
                {renderField(`${av.sideA} (m)`, qA, setQA)}
                {renderField(`${av.sideB} (m)`, qB, setQB)}
                {renderField(`${av.sideC} (m)`, qC, setQC)}
                {renderField(`${av.sideD} (m)`, qD, setQD)}
              </div>
              {renderField(`${av.diagonalE} (m)`, qE, setQE)}
            </div>

            <div className="space-y-3 lg:col-span-7 landscape:col-span-7">
              {!resIrregular.valid ? (
                <div
                  data-testid="irregular-invalid-warning"
                  className="rounded-2xl border border-rose-500/40 bg-rose-500/12 p-4 text-xs font-bold text-rose-300"
                >
                  {av.invalidIrregular}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-2xl border border-[#7C3AED] bg-[var(--bg-surface)] p-3.5">
                      <div className="text-xs text-[var(--text-muted)]">{av.totalAreaM2}</div>
                      <div dir="ltr" data-testid="irregular-total-area" className="math-ltr mt-1 text-2xl font-extrabold text-white">
                        {formatNumber(resIrregular.totalAreaM2, settings.decimals)} m²
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[#8B5CF6]/50 bg-[var(--accent-tint)] p-3.5">
                      <div className="text-xs text-[#C4B5FD]">{av.iraqiDonum}</div>
                      <div dir="ltr" data-testid="irregular-donum" className="math-ltr mt-1 text-2xl font-extrabold text-[#E9D5FF]">
                        {formatNumber(resIrregular.donum, 4)} {av.donumUnit}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                      <div className="text-[var(--text-muted)]">{av.tri1Area}</div>
                      <div dir="ltr" className="math-ltr mt-0.5 text-sm font-bold text-white">
                        {formatNumber(resIrregular.tri1Area, settings.decimals)} m²
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                      <div className="text-[var(--text-muted)]">{av.tri2Area}</div>
                      <div dir="ltr" className="math-ltr mt-0.5 text-sm font-bold text-white">
                        {formatNumber(resIrregular.tri2Area, settings.decimals)} m²
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                      <div className="text-[var(--text-muted)]">{av.perimeterLabel}</div>
                      <div dir="ltr" className="math-ltr mt-0.5 text-sm font-bold text-[#A78BFA]">
                        {formatNumber(resIrregular.perimeter, settings.decimals)} m
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Irregular Quad Blueprint SVG */}
              <div dir="ltr" className="rounded-2xl border border-[var(--border-subtle)] bg-[#0B0B0E] p-3">
                <svg viewBox="0 0 400 165" className="w-full h-auto max-h-[175px]" aria-label="Irregular Plot Triangulation">
                  <rect x={0} y={0} width={400} height={165} fill="#0B0B0E" rx={8} />
                  <polygon points="85,132 125,30 315,45 285,138" fill="#7C3AED" fillOpacity={0.2} stroke="#8B5CF6" strokeWidth={2} />
                  <line x1={85} y1={132} x2={315} y2={45} stroke="#34D399" strokeWidth={1.6} strokeDasharray="5 3" />
                  <text x={92} y={78} textAnchor="end" fill="#E9D5FF" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">A={qA}m</text>
                  <text x={220} y={24} textAnchor="middle" fill="#E9D5FF" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">B={qB}m</text>
                  <text x={312} y={96} textAnchor="start" fill="#E9D5FF" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">C={qC}m</text>
                  <text x={185} y={152} textAnchor="middle" fill="#E9D5FF" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">D={qD}m</text>
                  <text x={202} y={82} textAnchor="middle" transform="rotate(-21 202 82)" fill="#34D399" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">E={qE}m</text>
                </svg>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!resIrregular.valid}
                  onClick={() =>
                    sendValueToTab('scale', resIrregular.totalAreaM2, 'm2', 'areas', 'area')
                  }
                  className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9] disabled:opacity-40"
                >
                  <Compass className="h-4 w-4" />
                  <span>{av.sendAreaToScale}</span>
                </button>
                <button
                  type="button"
                  disabled={!resIrregular.valid}
                  onClick={() =>
                    openSaveSheet({
                      defaultLabel: av.tabIrregular,
                      valueText: `${formatNumber(resIrregular.totalAreaM2, settings.decimals)} m² (${formatNumber(resIrregular.donum, 3)} ${av.donumUnit})`,
                      numericValue: resIrregular.totalAreaM2,
                      unit: 'm²',
                      source: 'areas',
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

        {/* SUB-TAB 3: 3D SOLIDS */}
        {subTab === '3d' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 landscape:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {av.unitLabel}
                </span>
                <div dir="ltr" className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] p-0.5">
                  {LENGTH_UNITS.map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnit(u)}
                      className={`math-ltr rounded-md px-2.5 py-0.5 text-xs font-bold ${
                        unit === u ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {solids3DList.map((sl) => (
                  <button
                    key={sl.id}
                    type="button"
                    data-testid={`solid-3d-${sl.id}`}
                    onClick={() => setSolid3D(sl.id)}
                    className={`min-h-[36px] rounded-xl border px-2 py-1 text-[11px] font-bold transition ${
                      solid3D === sl.id
                        ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {sl.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(solid3D === 'cube' || solid3D === 'prism' || solid3D === 'pyramid') &&
                  renderField(av.sideA, d3a, setD3a)}
                {solid3D === 'prism' && renderField(av.sideB, d3b, setD3b)}
                {(solid3D === 'cylinder' || solid3D === 'cone' || solid3D === 'sphere') &&
                  renderField(av.radiusR, d3r, setD3r)}
                {solid3D !== 'cube' && solid3D !== 'sphere' && renderField(av.heightH, d3h, setD3h)}
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7 landscape:col-span-7">
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-3 sm:col-span-1 rounded-2xl border border-[#7C3AED] bg-[var(--bg-surface)] p-3.5">
                  <div className="text-[11px] text-[var(--text-muted)]">{av.volumeLabel}</div>
                  <div dir="ltr" data-testid="geo-3d-volume" className="math-ltr mt-1 text-xl font-extrabold text-white">
                    {Number.isFinite(res3D.volume) ? `${formatNumber(res3D.volume, settings.decimals)} ${volUnitSym}` : '—'}
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                  <div className="text-[11px] text-[var(--text-muted)]">{av.lateralAreaLabel}</div>
                  <div dir="ltr" className="math-ltr mt-1 text-base font-bold text-[#C4B5FD]">
                    {Number.isFinite(res3D.lateralArea) ? `${formatNumber(res3D.lateralArea, settings.decimals)} ${areaUnitSym}` : '—'}
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                  <div className="text-[11px] text-[var(--text-muted)]">{av.totalSurfaceLabel}</div>
                  <div dir="ltr" className="math-ltr mt-1 text-base font-bold text-white">
                    {Number.isFinite(res3D.totalSurfaceArea) ? `${formatNumber(res3D.totalSurfaceArea, settings.decimals)} ${areaUnitSym}` : '—'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3.5 py-2 text-xs">
                <span className="font-semibold text-[#C4B5FD]">{av.formulaLabel}</span>
                <span dir="ltr" className="math-ltr font-bold text-white">{res3D.formula}</span>
              </div>

              {/* 3D Isometric Blueprint SVG */}
              <div dir="ltr" className="rounded-2xl border border-[var(--border-subtle)] bg-[#0B0B0E] p-3">
                <svg viewBox="0 0 400 155" className="w-full h-auto max-h-[170px]" aria-label="3D Solid Isometric Blueprint">
                  <rect x={0} y={0} width={400} height={155} fill="#0B0B0E" rx={8} />
                  {(solid3D === 'cube' || solid3D === 'prism') && (
                    <g>
                      <polygon points="145,55 245,55 275,34 175,34" fill="#7C3AED" fillOpacity={0.28} stroke="#8B5CF6" strokeWidth={1.8} />
                      <rect x={145} y={55} width={100} height={70} fill="#7C3AED" fillOpacity={0.18} stroke="#8B5CF6" strokeWidth={1.8} />
                      <polygon points="245,55 275,34 275,104 245,125" fill="#7C3AED" fillOpacity={0.12} stroke="#8B5CF6" strokeWidth={1.8} />
                      <text x={195} y={142} textAnchor="middle" fill="#E9D5FF" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        a={d3a} · h={solid3D === 'cube' ? d3a : d3h} {unit}
                      </text>
                    </g>
                  )}
                  {solid3D === 'cylinder' && (
                    <g>
                      <ellipse cx={200} cy={40} rx={52} ry={16} fill="#7C3AED" fillOpacity={0.28} stroke="#8B5CF6" strokeWidth={1.8} />
                      <line x1={148} y1={40} x2={148} y2={115} stroke="#8B5CF6" strokeWidth={1.8} />
                      <line x1={252} y1={40} x2={252} y2={115} stroke="#8B5CF6" strokeWidth={1.8} />
                      <path d="M 148 115 A 52 16 0 0 0 252 115" fill="none" stroke="#8B5CF6" strokeWidth={1.8} />
                      <text x={264} y={80} fill="#E9D5FF" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">h={d3h}</text>
                      <text x={200} y={144} textAnchor="middle" fill="#34D399" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">r={d3r} {unit}</text>
                    </g>
                  )}
                  {solid3D === 'cone' && (
                    <g>
                      <ellipse cx={200} cy={120} rx={55} ry={15} fill="#7C3AED" fillOpacity={0.22} stroke="#8B5CF6" strokeWidth={1.8} />
                      <line x1={145} y1={120} x2={200} y2={28} stroke="#8B5CF6" strokeWidth={1.8} />
                      <line x1={255} y1={120} x2={200} y2={28} stroke="#8B5CF6" strokeWidth={1.8} />
                      <line x1={200} y1={28} x2={200} y2={120} stroke="#34D399" strokeWidth={1.4} strokeDasharray="4 3" />
                      <text x={208} y={82} fill="#34D399" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">h={d3h} · r={d3r}</text>
                    </g>
                  )}
                  {solid3D === 'sphere' && (
                    <g>
                      <circle cx={200} cy={78} r={54} fill="#7C3AED" fillOpacity={0.22} stroke="#8B5CF6" strokeWidth={1.8} />
                      <ellipse cx={200} cy={78} rx={54} ry={16} fill="none" stroke="#A78BFA" strokeWidth={1.2} strokeDasharray="4 3" />
                      <line x1={200} y1={78} x2={254} y2={78} stroke="#34D399" strokeWidth={1.6} />
                      <text x={227} y={70} textAnchor="middle" fill="#34D399" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">r={d3r}</text>
                    </g>
                  )}
                  {solid3D === 'pyramid' && (
                    <g>
                      <polygon points="135,122 235,122 268,98 168,98" fill="#7C3AED" fillOpacity={0.2} stroke="#8B5CF6" strokeWidth={1.6} />
                      <line x1={135} y1={122} x2={201} y2={26} stroke="#8B5CF6" strokeWidth={1.8} />
                      <line x1={235} y1={122} x2={201} y2={26} stroke="#8B5CF6" strokeWidth={1.8} />
                      <line x1={268} y1={98} x2={201} y2={26} stroke="#8B5CF6" strokeWidth={1.8} />
                      <line x1={201} y1={26} x2={201} y2={110} stroke="#34D399" strokeWidth={1.4} strokeDasharray="4 3" />
                      <text x={200} y={144} textAnchor="middle" fill="#E9D5FF" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">a={d3a} · h={d3h} {unit}</text>
                    </g>
                  )}
                </svg>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!res3D.valid}
                  onClick={() => handleCopy('3d', formatNumber(res3D.volume, settings.decimals))}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] disabled:opacity-40"
                >
                  {copiedKey === '3d' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  <span>{av.copyResult}</span>
                </button>
                <button
                  type="button"
                  disabled={!res3D.valid}
                  onClick={() =>
                    sendValueToTab('scale', res3D.totalSurfaceArea, AREA_UNIT_MAP[unit], 'areas', 'area')
                  }
                  className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#6D28D9] disabled:opacity-40"
                >
                  <Compass className="h-4 w-4" />
                  <span>{av.sendAreaToScale}</span>
                </button>
                <button
                  type="button"
                  disabled={!res3D.valid}
                  onClick={() =>
                    openSaveSheet({
                      defaultLabel: solids3DList.find((x) => x.id === solid3D)?.label || '3D Volume',
                      valueText: `${formatNumber(res3D.volume, settings.decimals)} ${volUnitSym}`,
                      numericValue: res3D.volume,
                      unit: volUnitSym,
                      source: 'areas',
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
      </div>
    </div>
  );
};
