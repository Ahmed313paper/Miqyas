import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookmarkPlus, Compass } from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { NativeInput } from '../ui/NativeInput';
import { getCopy } from '../../utils/i18n';
import { formatNumber } from '../../utils/mathEngine';
import {
  ObliqueTriangleCase,
  RightTriangleCase,
  solveObliqueTriangle,
  solveRightTriangle,
} from '../../utils/triangleEngine';

interface TriangleSolverPageProps {
  onBack: () => void;
}

type TriMode = 'right' | 'oblique';

export const TriangleSolverPage: React.FC<TriangleSolverPageProps> = ({ onBack }) => {
  const { settings, sendValueToTab, openSaveSheet } = useAppBridge();
  const t = getCopy(settings.language);
  const isRtl = settings.language === 'ar';
  const tr = t.engineering.triangles;

  const [mode, setMode] = useState<TriMode>('right');

  // Right Triangle Inputs
  const [rightCase, setRightCase] = useState<RightTriangleCase>('ab');
  const [rA, setRA] = useState('3');
  const [rB, setRB] = useState('4');
  const [rC, setRC] = useState('5');
  const [rAlpha, setRAlpha] = useState('36.87');

  // Oblique Triangle Inputs
  const [obliqueCase, setObliqueCase] = useState<ObliqueTriangleCase>('sss');
  const [oA, setOA] = useState('7');
  const [oB, setOB] = useState('8');
  const [oC, setOC] = useState('9');
  const [oAngA, setOAngA] = useState('50');
  const [oAngB, setOAngB] = useState('60');
  const [oAngC, setOAngC] = useState('60');

  const rightSol = useMemo(
    () =>
      solveRightTriangle(rightCase, {
        a: Number(rA),
        b: Number(rB),
        c: Number(rC),
        alpha: Number(rAlpha),
      }),
    [rightCase, rA, rB, rC, rAlpha]
  );

  const obliqueSol = useMemo(
    () =>
      solveObliqueTriangle(obliqueCase, {
        a: Number(oA),
        b: Number(oB),
        c: Number(oC),
        A: Number(oAngA),
        B: Number(oAngB),
        C: Number(oAngC),
      }),
    [obliqueCase, oA, oB, oC, oAngA, oAngB, oAngC]
  );

  const sol = mode === 'right' ? rightSol : obliqueSol;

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

  // Dynamic proportional SVG triangle vertices
  const svgCoords = useMemo(() => {
    if (!sol.valid || sol.c <= 0) {
      return { x1: 60, y1: 125, x2: 340, y2: 125, x3: 340, y3: 35 };
    }
    const maxW = 250;
    const maxH = 92;
    const bx = sol.b;
    const ax = sol.a;
    const cx = sol.c;
    // Place base along bottom: for right triangle base = b, height = a; for oblique base = c
    if (mode === 'right') {
      const sc = Math.min(maxW / Math.max(0.1, bx), maxH / Math.max(0.1, ax));
      const bw = bx * sc;
      const ah = ax * sc;
      const x1 = (400 - bw) / 2;
      const y1 = 128;
      return { x1, y1, x2: x1 + bw, y2: y1, x3: x1 + bw, y3: y1 - ah };
    }
    const cosA = (bx * bx + cx * cx - ax * ax) / (2 * bx * cx);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const px = bx * cosA;
    const py = bx * sinA;
    const minX = Math.min(0, px);
    const maxX = Math.max(cx, px);
    const sc = Math.min(maxW / Math.max(0.1, maxX - minX), maxH / Math.max(0.1, py));
    const offsetX = (400 - (maxX - minX) * sc) / 2 - minX * sc;
    const baseY = 128;
    return {
      x1: offsetX,
      y1: baseY,
      x2: offsetX + cx * sc,
      y2: baseY,
      x3: offsetX + px * sc,
      y3: baseY - py * sc,
    };
  }, [sol, mode]);

  return (
    <div
      data-testid="triangle-solver-page"
      className="mx-auto flex h-full w-full max-w-6xl flex-col gap-2.5 p-3 sm:p-4 max-md:landscape:gap-1.5 max-md:landscape:p-2"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 max-md:landscape:py-1 shrink-0">
        <button
          type="button"
          onClick={onBack}
          data-testid="triangles-back-btn"
          className="flex min-h-[36px] max-md:landscape:min-h-[30px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 max-md:landscape:py-1 text-xs font-bold text-[var(--text-primary)] hover:border-[#7C3AED] transition"
        >
          {isRtl ? <ArrowRight className="h-4 w-4 text-[#A78BFA]" /> : <ArrowLeft className="h-4 w-4 text-[#A78BFA]" />}
          <span>{t.engineering.back}</span>
        </button>
        <h1 className="truncate text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
          {t.engineering.cards.trianglesTitle}
        </h1>
        <div className="w-16 hidden sm:block" aria-hidden="true" />
      </div>

      {/* 2 Segmented Tabs */}
      <div
        role="tablist"
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 max-md:landscape:p-1 shrink-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'right'}
          data-testid="tri-tab-right"
          onClick={() => setMode('right')}
          className={`min-h-[36px] max-md:landscape:min-h-[30px] rounded-xl px-3 py-1 text-xs sm:text-sm font-bold ${
            mode === 'right' ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-secondary)]'
          }`}
        >
          {tr.tabRight}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'oblique'}
          data-testid="tri-tab-oblique"
          onClick={() => setMode('oblique')}
          className={`min-h-[36px] max-md:landscape:min-h-[30px] rounded-xl px-3 py-1 text-xs sm:text-sm font-bold ${
            mode === 'oblique' ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-secondary)]'
          }`}
        >
          {tr.tabOblique}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-auto scroll-region pb-2">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
          {/* Controls Column */}
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 landscape:col-span-5">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {tr.knownCase}
              </span>
              {mode === 'right' ? (
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'ab', label: tr.rightCases.ab },
                      { id: 'ac', label: tr.rightCases.ac },
                      { id: 'a-alpha', label: tr.rightCases.aAlpha },
                      { id: 'c-alpha', label: tr.rightCases.cAlpha },
                    ] as const
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setRightCase(c.id)}
                      className={`min-h-[36px] rounded-xl border px-2 py-1 text-[11px] font-bold transition ${
                        rightCase === c.id
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'sss', label: tr.obliqueCases.sss },
                      { id: 'sas', label: tr.obliqueCases.sas },
                      { id: 'asa', label: tr.obliqueCases.asa },
                      { id: 'aas', label: tr.obliqueCases.aas },
                    ] as const
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      data-testid={`oblique-case-${c.id}`}
                      onClick={() => setObliqueCase(c.id)}
                      className={`min-h-[36px] rounded-xl border px-2 py-1 text-[11px] font-bold transition ${
                        obliqueCase === c.id
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {mode === 'right' ? (
              <div className="grid grid-cols-2 gap-2">
                {(rightCase === 'ab' || rightCase === 'ac' || rightCase === 'a-alpha') &&
                  renderField(tr.sideA, rA, setRA)}
                {rightCase === 'ab' && renderField(tr.sideB, rB, setRB)}
                {(rightCase === 'ac' || rightCase === 'c-alpha') &&
                  renderField(tr.sideC, rC, setRC)}
                {(rightCase === 'a-alpha' || rightCase === 'c-alpha') &&
                  renderField(tr.angleA, rAlpha, setRAlpha)}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {(obliqueCase === 'sss' || obliqueCase === 'sas' || obliqueCase === 'aas') &&
                  renderField(tr.sideA, oA, setOA)}
                {(obliqueCase === 'sss' || obliqueCase === 'sas') &&
                  renderField(tr.sideB, oB, setOB)}
                {(obliqueCase === 'sss' || obliqueCase === 'asa') &&
                  renderField(tr.sideC, oC, setOC)}
                {(obliqueCase === 'asa' || obliqueCase === 'aas') &&
                  renderField(tr.angleA, oAngA, setOAngA)}
                {(obliqueCase === 'asa' || obliqueCase === 'aas') &&
                  renderField(tr.angleB, oAngB, setOAngB)}
                {obliqueCase === 'sas' && renderField(tr.angleC, oAngC, setOAngC)}
              </div>
            )}
          </div>

          {/* Outputs & Live Blueprint SVG */}
          <div className="space-y-3 lg:col-span-7 landscape:col-span-7">
            {!sol.valid ? (
              <div className="rounded-2xl border border-rose-500/40 bg-rose-500/12 p-4 text-xs font-bold text-rose-300">
                {tr.invalidTriangle}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <div className="text-[11px] text-[var(--text-muted)]">{tr.sideA}</div>
                    <div dir="ltr" className="math-ltr mt-0.5 text-base font-extrabold text-white">
                      {formatNumber(sol.a, settings.decimals)} m
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <div className="text-[11px] text-[var(--text-muted)]">{tr.sideB}</div>
                    <div dir="ltr" className="math-ltr mt-0.5 text-base font-extrabold text-white">
                      {formatNumber(sol.b, settings.decimals)} m
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#7C3AED] bg-[var(--bg-surface)] p-2.5">
                    <div className="text-[11px] text-[var(--text-muted)]">{tr.sideC}</div>
                    <div dir="ltr" data-testid="tri-side-c" className="math-ltr mt-0.5 text-base font-extrabold text-[#C4B5FD]">
                      {formatNumber(sol.c, settings.decimals)} m
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <div className="text-[var(--text-muted)]">α / β / γ</div>
                    <div dir="ltr" className="math-ltr mt-0.5 font-bold text-[#A78BFA]">
                      {formatNumber(sol.angleA, 1)}° · {formatNumber(sol.angleB, 1)}° · {formatNumber(sol.angleC, 1)}°
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <div className="text-[var(--text-muted)]">{tr.area}</div>
                    <div dir="ltr" className="math-ltr mt-0.5 font-bold text-white">
                      {formatNumber(sol.area, settings.decimals)} m²
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <div className="text-[var(--text-muted)]">{tr.perimeter}</div>
                    <div dir="ltr" className="math-ltr mt-0.5 font-bold text-white">
                      {formatNumber(sol.perimeter, settings.decimals)} m
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <div className="text-[var(--text-muted)]">
                      {mode === 'right' ? tr.slopeGrade : tr.altitudeHc}
                    </div>
                    <div dir="ltr" className="math-ltr mt-0.5 font-bold text-emerald-300">
                      {mode === 'right'
                        ? `${formatNumber(sol.slopePct, 1)}%`
                        : `${formatNumber(sol.altitudeHc, settings.decimals)} m`}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Dynamic Live Blueprint SVG */}
            <div dir="ltr" className="rounded-2xl border border-[var(--border-subtle)] bg-[#0B0B0E] p-3">
              <svg viewBox="0 0 400 160" className="w-full h-auto max-h-[175px]" aria-label="Triangle Blueprint SVG">
                <rect x={0} y={0} width={400} height={160} fill="#0B0B0E" rx={8} />
                <polygon
                  points={`${svgCoords.x1},${svgCoords.y1} ${svgCoords.x2},${svgCoords.y2} ${svgCoords.x3},${svgCoords.y3}`}
                  fill="#7C3AED"
                  fillOpacity={0.22}
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
                {mode === 'right' && (
                  <rect
                    x={svgCoords.x2 - 12}
                    y={svgCoords.y2 - 12}
                    width={12}
                    height={12}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth={1.3}
                  />
                )}
                <text
                  x={(svgCoords.x1 + svgCoords.x2) / 2}
                  y={svgCoords.y1 + 16}
                  textAnchor="middle"
                  fill="#E9D5FF"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {mode === 'right' ? `b = ${formatNumber(sol.b, 2)}` : `c = ${formatNumber(sol.c, 2)}`}
                </text>
                <text
                  x={svgCoords.x2 + 8}
                  y={(svgCoords.y2 + svgCoords.y3) / 2}
                  textAnchor="start"
                  fill="#C4B5FD"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {`a = ${formatNumber(sol.a, 2)}`}
                </text>
                <text
                  x={(svgCoords.x1 + svgCoords.x3) / 2 - 10}
                  y={(svgCoords.y1 + svgCoords.y3) / 2 - 4}
                  textAnchor="end"
                  fill="#34D399"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {mode === 'right' ? `c = ${formatNumber(sol.c, 2)}` : `b = ${formatNumber(sol.b, 2)}`}
                </text>
              </svg>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!sol.valid}
                data-testid="tri-send-scale"
                onClick={() => sendValueToTab('scale', sol.c, 'm', 'triangles', 'linear')}
                className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9] disabled:opacity-40"
              >
                <Compass className="h-4 w-4" />
                <span>{tr.sendHypotenuseToScale}</span>
              </button>
              <button
                type="button"
                disabled={!sol.valid}
                onClick={() =>
                  openSaveSheet({
                    defaultLabel: mode === 'right' ? tr.tabRight : tr.tabOblique,
                    valueText: `a=${formatNumber(sol.a, 2)}m, b=${formatNumber(sol.b, 2)}m, c=${formatNumber(sol.c, 2)}m (${formatNumber(sol.area, 2)} m²)`,
                    numericValue: sol.c,
                    unit: 'm',
                    source: 'triangles',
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
      </div>
    </div>
  );
};
