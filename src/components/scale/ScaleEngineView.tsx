import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, BookmarkPlus, Check, ChevronDown, Copy, SlidersHorizontal } from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { NativeInput } from '../ui/NativeInput';
import { getCopy } from '../../utils/i18n';
import { formatNumber } from '../../utils/mathEngine';
import {
  AreaScaleUnit,
  computeSheetFit,
  convertAreaScale,
  convertLinearScale,
  convertScaleToScale,
  LinearScaleUnit,
  PAPER_SIZES_MM,
  PaperSizeId,
  QUICK_SCALES,
  SheetOrientationOption,
} from '../../utils/scaleEngine';

type ScaleSubTab = 'real-drawing' | 'scale-scale' | 'areas' | 'sheet-fit';

const LINEAR_UNITS: LinearScaleUnit[] = ['m', 'cm', 'mm', 'ft', 'in'];
const AREA_UNITS: AreaScaleUnit[] = ['m2', 'cm2', 'mm2', 'ft2'];
const PAPER_IDS: PaperSizeId[] = ['A0', 'A1', 'A2', 'A3', 'A4'];

export const ScaleEngineView: React.FC = () => {
  const { settings, bridgedValue, clearBridgedValue, sendValueToTab, openSaveSheet, showToast } =
    useAppBridge();
  const t = getCopy(settings.language);

  const [subTab, setSubTab] = useState<ScaleSubTab>('real-drawing');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [bridgeBadge, setBridgeBadge] = useState<string | null>(null);

  // Sub-tab 1: Real <-> Drawing
  const [direction, setDirection] = useState<'real-to-drawing' | 'drawing-to-real'>('real-to-drawing');
  const [inputVal, setInputVal] = useState<string>('5');
  const [inUnit, setInUnit] = useState<LinearScaleUnit>('m');
  const [outUnit, setOutUnit] = useState<LinearScaleUnit>('cm');
  const [scaleRatio, setScaleRatio] = useState<number>(100);
  const [customScaleText, setCustomScaleText] = useState<string>('100');
  const [customScaleOpen, setCustomScaleOpen] = useState<boolean>(false);
  const [matrixOpen, setMatrixOpen] = useState<boolean>(false);
  const customScaleInputRef = useRef<HTMLInputElement | null>(null);

  // Sub-tab 2: Scale <-> Scale
  const [s2sLength, setS2sLength] = useState<string>('10');
  const [s2sUnit, setS2sUnit] = useState<'cm' | 'mm'>('cm');
  const [sourceScale, setSourceScale] = useState<string>('100');
  const [targetScale, setTargetScale] = useState<string>('50');

  // Sub-tab 3: Areas (1:S^2)
  const [areaDir, setAreaDir] = useState<'real-to-drawing' | 'drawing-to-real'>('real-to-drawing');
  const [areaInput, setAreaInput] = useState<string>('100');
  const [areaInUnit, setAreaInUnit] = useState<AreaScaleUnit>('m2');
  const [areaOutUnit, setAreaOutUnit] = useState<AreaScaleUnit>('cm2');
  const [areaScaleText, setAreaScaleText] = useState<string>('100');

  // Sub-tab 4: Sheet Fit Advisor
  const [projWidth, setProjWidth] = useState<string>('24');
  const [projLength, setProjLength] = useState<string>('36');
  const [paperSize, setPaperSize] = useState<PaperSizeId>('A3');
  const [orientation, setOrientation] = useState<SheetOrientationOption>('auto');
  const [marginMm, setMarginMm] = useState<string>('15');

  // Smart Bridge ingestion (linear or area)
  useEffect(() => {
    if (bridgedValue && bridgedValue.source !== 'scale') {
      const u = bridgedValue.unit;
      if (bridgedValue.kind === 'area') {
        setSubTab('areas');
        setAreaDir('real-to-drawing');
        setAreaInput(formatNumber(bridgedValue.value, settings.decimals));
        if (u === 'm2' || u === 'cm2' || u === 'mm2' || u === 'ft2') {
          setAreaInUnit(u);
        } else {
          setAreaInUnit('m2');
        }
        setAreaOutUnit('cm2');
        setBridgeBadge(`${formatNumber(bridgedValue.value, settings.decimals)} ${u || 'm²'}`);
      } else {
        setSubTab('real-drawing');
        setDirection('real-to-drawing');
        setInputVal(formatNumber(bridgedValue.value, settings.decimals));
        if (u === 'm' || u === 'cm' || u === 'mm' || u === 'ft' || u === 'in') {
          setInUnit(u);
        } else {
          setInUnit('m');
        }
        setOutUnit('cm');
        setBridgeBadge(`${formatNumber(bridgedValue.value, settings.decimals)} ${u || 'm'}`);
      }
      clearBridgedValue();
    }
  }, [bridgedValue, clearBridgedValue, settings.decimals]);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    showToast(t.copiedToast);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1400);
  };

  // Sub-tab 1 computations
  const activeScale = Number(customScaleText) > 0 ? Number(customScaleText) : scaleRatio;
  const primaryScaled = useMemo(
    () => convertLinearScale(Number(inputVal), inUnit, activeScale, direction, outUnit),
    [inputVal, inUnit, activeScale, direction, outUnit]
  );

  const realForMatrix = useMemo(() => {
    const val = Number(inputVal);
    if (!Number.isFinite(val)) return NaN;
    return direction === 'real-to-drawing'
      ? val
      : convertLinearScale(val, inUnit, activeScale, 'drawing-to-real', 'm');
  }, [inputVal, direction, inUnit, activeScale]);

  const matrixItems = useMemo(() => {
    const fromU = direction === 'real-to-drawing' ? inUnit : 'm';
    const targetOut = direction === 'real-to-drawing' ? outUnit : 'cm';
    return QUICK_SCALES.map((scale) => ({
      scale,
      value: convertLinearScale(realForMatrix, fromU, scale, 'real-to-drawing', targetOut),
    }));
  }, [realForMatrix, direction, inUnit, outUnit]);

  const isCustomScaleActive = !(QUICK_SCALES as readonly number[]).includes(activeScale);

  // Sub-tab 2 computations
  const s2sResult = useMemo(
    () => convertScaleToScale(Number(s2sLength), s2sUnit, Number(sourceScale), Number(targetScale)),
    [s2sLength, s2sUnit, sourceScale, targetScale]
  );

  // Sub-tab 3 computations
  const areaConverted = useMemo(
    () => convertAreaScale(Number(areaInput), areaInUnit, Number(areaScaleText), areaDir, areaOutUnit),
    [areaInput, areaInUnit, areaScaleText, areaDir, areaOutUnit]
  );

  // Sub-tab 4 computations
  const sheetFit = useMemo(
    () =>
      computeSheetFit(
        Number(projWidth),
        Number(projLength),
        paperSize,
        orientation,
        Number(marginMm)
      ),
    [projWidth, projLength, paperSize, orientation, marginMm]
  );

  const tabs: { id: ScaleSubTab; label: string }[] = [
    { id: 'real-drawing', label: t.scale.tabs.realDrawing },
    { id: 'scale-scale', label: t.scale.tabs.scaleToScale },
    { id: 'areas', label: t.scale.tabs.areas },
    { id: 'sheet-fit', label: t.scale.tabs.sheetFit },
  ];

  const areaUnitLabels: Record<AreaScaleUnit, string> = {
    m2: 'm²',
    cm2: 'cm²',
    mm2: 'mm²',
    ft2: 'ft²',
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col gap-2.5 px-3 pt-2.5 pb-2 sm:px-4 sm:pt-3 max-md:landscape:gap-1.5 max-md:landscape:p-2">
      {/* Compact 4-Mode Segmented Bar */}
      <div
        role="tablist"
        aria-label="Scale Engine Modes"
        className="flex items-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 max-md:landscape:p-1 shrink-0"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subTab === tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`flex-auto min-h-[34px] max-md:landscape:min-h-[28px] rounded-xl px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-bold whitespace-nowrap text-center transition ${
              subTab === tab.id
                ? 'bg-[#7C3AED] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {bridgeBadge && (
        <div
          data-testid="scale-bridge-banner"
          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3 py-1.5 text-xs shrink-0"
        >
          <span className="font-semibold text-[#C4B5FD]">
            {t.scale.bridgedFrom}{' '}
            <span dir="ltr" className="math-ltr font-bold text-white">
              {bridgeBadge}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setBridgeBadge(null)}
            className="text-xs font-bold text-[var(--text-secondary)] hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 min-h-0 overflow-y-auto scroll-region pb-2">
        {/* SUB-TAB 1: REAL <-> DRAWING (Zero-Scroll Core Workflow) */}
        {subTab === 'real-drawing' && (
          <div className="space-y-2.5">
            {/* Unified Conversion Card: Direction + Input + Hero Output + Quick Scale Grid */}
            <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
              {/* Compact Low-Height Direction Switcher */}
              <div className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setDirection('real-to-drawing');
                    setInUnit('m');
                    setOutUnit('cm');
                  }}
                  className={`flex-1 min-h-[30px] rounded-lg px-2 py-1 text-[11px] sm:text-xs font-bold whitespace-nowrap transition ${
                    direction === 'real-to-drawing'
                      ? 'bg-[#7C3AED] text-white shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.scale.realToDrawing}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next =
                      direction === 'real-to-drawing' ? 'drawing-to-real' : 'real-to-drawing';
                    setDirection(next);
                    setInUnit(next === 'real-to-drawing' ? 'm' : 'cm');
                    setOutUnit(next === 'real-to-drawing' ? 'cm' : 'm');
                  }}
                  aria-label={t.units.swap}
                  className="mx-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#A78BFA] hover:bg-[var(--accent-tint)] transition"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDirection('drawing-to-real');
                    setInUnit('cm');
                    setOutUnit('m');
                  }}
                  className={`flex-1 min-h-[30px] rounded-lg px-2 py-1 text-[11px] sm:text-xs font-bold whitespace-nowrap transition ${
                    direction === 'drawing-to-real'
                      ? 'bg-[#7C3AED] text-white shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.scale.drawingToReal}
                </button>
              </div>

              {/* Single-Line Input Row */}
              <div className="flex items-center gap-2">
                <NativeInput
                  dir="ltr"
                  inputMode="decimal"
                  aria-label={t.scale.inputValue}
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  data-testid="scale-input-val"
                  className="math-ltr min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-xl font-extrabold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                />

                <select
                  dir="ltr"
                  aria-label={t.scale.unit}
                  value={inUnit}
                  onChange={(e) => setInUnit(e.target.value as LinearScaleUnit)}
                  className="math-ltr h-[46px] w-20 shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2 text-center text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                >
                  {LINEAR_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              {/* Immediate Hero Output Row (Directly Below Input) */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)]/55 px-3 py-2.5">
                <div
                  dir="ltr"
                  data-testid="scale-primary-result"
                  className="math-ltr flex items-baseline gap-1.5 text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]"
                >
                  <span>
                    {Number.isFinite(primaryScaled)
                      ? formatNumber(primaryScaled, settings.decimals)
                      : '—'}
                  </span>
                  <span className="text-base sm:text-lg font-bold text-[#A78BFA]">{outUnit}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <div
                    dir="ltr"
                    className="flex items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] p-0.5"
                  >
                    {(['cm', 'mm', 'm'] as LinearScaleUnit[]).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setOutUnit(u)}
                        className={`math-ltr min-h-[28px] rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                          outUnit === u
                            ? 'bg-[#7C3AED] text-white'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={!Number.isFinite(primaryScaled)}
                    onClick={() =>
                      handleCopy('primary', formatNumber(primaryScaled, settings.decimals))
                    }
                    aria-label={t.scale.copy}
                    data-testid="scale-copy-btn"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 transition"
                  >
                    {copiedKey === 'primary' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={!Number.isFinite(primaryScaled)}
                    onClick={() =>
                      sendValueToTab('calculator', primaryScaled, outUnit, 'scale')
                    }
                    data-testid="scale-send-calc-btn"
                    className="flex h-8 items-center rounded-lg bg-[#7C3AED] px-2.5 text-[11px] font-bold text-white hover:bg-[#6D28D9] disabled:opacity-40 transition whitespace-nowrap"
                  >
                    {t.scale.sendToCalc}
                  </button>
                </div>
              </div>

              {/* Quick Architectural Scale Grid (4x2) + Collapsible Custom Scale Chip */}
              <div className="space-y-2 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[var(--text-secondary)]">
                      {t.scale.scaleRatio}
                    </span>
                    <span dir="ltr" className="math-ltr text-xs font-extrabold text-[#A78BFA]">
                      1:{activeScale}
                    </span>
                  </div>

                  {!customScaleOpen ? (
                    <button
                      type="button"
                      data-testid="custom-scale-toggle"
                      onClick={() => {
                        setCustomScaleOpen(true);
                        window.setTimeout(() => customScaleInputRef.current?.focus(), 40);
                      }}
                      className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                        isCustomScaleActive
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <SlidersHorizontal className="h-3 w-3" />
                      <span>
                        {t.scale.customScaleChip}
                        {isCustomScaleActive ? ` ${activeScale}` : ''}
                      </span>
                    </button>
                  ) : (
                    <div
                      dir="ltr"
                      className="flex items-center gap-1.5 rounded-lg border border-[#7C3AED] bg-[var(--bg-input)] px-2 py-0.5"
                    >
                      <span className="math-ltr whitespace-nowrap shrink-0 text-xs font-bold text-[var(--text-muted)]">
                        1 :
                      </span>
                      <NativeInput
                        ref={customScaleInputRef}
                        dir="ltr"
                        inputMode="numeric"
                        aria-label={t.scale.customScale}
                        data-testid="custom-scale-input"
                        value={customScaleText}
                        onChange={(e) => {
                          setCustomScaleText(e.target.value);
                          const n = Number(e.target.value);
                          if (n > 0) setScaleRatio(n);
                        }}
                        className="math-ltr w-14 bg-transparent text-center text-xs font-bold text-[#A78BFA] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setCustomScaleOpen(false)}
                        aria-label={t.downloads.close}
                        className="text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] px-1"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                <div dir="ltr" className="grid grid-cols-4 gap-1.5">
                  {QUICK_SCALES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setScaleRatio(s);
                        setCustomScaleText(String(s));
                      }}
                      className={`math-ltr min-h-[36px] rounded-xl border text-xs font-bold transition ${
                        activeScale === s
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white shadow-sm'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      1:{s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Collapsible Simultaneous Scales Matrix Accordion (Collapsed by Default) */}
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <button
                type="button"
                aria-expanded={matrixOpen}
                data-testid="scale-matrix-accordion-btn"
                onClick={() => setMatrixOpen((prev) => !prev)}
                className="flex w-full min-h-[46px] items-center justify-between gap-2 px-4 py-2.5 text-start transition hover:bg-white/[0.03]"
              >
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  {t.scale.matrixTitle}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#A78BFA] transition-transform duration-200 ${
                    matrixOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {matrixOpen && (
                <div
                  data-testid="scale-matrix-content"
                  className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-input)]/60 p-3"
                >
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {matrixItems.map((item) => {
                      const outU = direction === 'real-to-drawing' ? outUnit : 'cm';
                      const formatted = Number.isFinite(item.value)
                        ? formatNumber(item.value, settings.decimals)
                        : '—';
                      return (
                        <button
                          key={item.scale}
                          type="button"
                          onClick={() => handleCopy(`m-${item.scale}`, formatted)}
                          className="flex flex-col items-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-start hover:border-[#7C3AED] transition"
                        >
                          <div className="flex w-full items-center justify-between">
                            <span dir="ltr" className="math-ltr text-[11px] font-bold text-[#A78BFA]">
                              1:{item.scale}
                            </span>
                            {copiedKey === `m-${item.scale}` ? (
                              <Check className="h-3 w-3 text-emerald-400" />
                            ) : (
                              <Copy className="h-3 w-3 text-[var(--text-muted)]" />
                            )}
                          </div>
                          <div
                            dir="ltr"
                            className="math-ltr mt-1 text-sm font-bold text-[var(--text-primary)]"
                          >
                            {formatted} {outU}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!Number.isFinite(primaryScaled)}
                      onClick={() =>
                        openSaveSheet({
                          defaultLabel: `${t.tabs.scale} 1:${activeScale}`,
                          valueText: `${inputVal} ${inUnit} → ${formatNumber(primaryScaled, settings.decimals)} ${outUnit} (1:${activeScale})`,
                          numericValue: primaryScaled,
                          unit: outUnit,
                          source: 'scale',
                        })
                      }
                      className="flex items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-bold text-[#A78BFA] hover:border-[#7C3AED] disabled:opacity-40"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />
                      <span>{t.saveToProjectBtn}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUB-TAB 2: SCALE <-> SCALE */}
        {subTab === 'scale-scale' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-7 landscape:col-span-7">
              <div className="grid grid-cols-3 gap-2">
                <label className="col-span-2 block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.sourcePaperLen}
                  </span>
                  <NativeInput
                    dir="ltr"
                    inputMode="decimal"
                    value={s2sLength}
                    onChange={(e) => setS2sLength(e.target.value)}
                    className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-lg font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.unit}
                  </span>
                  <select
                    dir="ltr"
                    value={s2sUnit}
                    onChange={(e) => setS2sUnit(e.target.value as 'cm' | 'mm')}
                    className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5 text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  >
                    <option value="cm">cm</option>
                    <option value="mm">mm</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 items-end">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.sourceScale}
                  </span>
                  <div dir="ltr" className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5">
                    <span className="math-ltr whitespace-nowrap shrink-0 text-sm font-bold text-[var(--text-muted)]">1 :</span>
                    <NativeInput
                      dir="ltr"
                      inputMode="numeric"
                      value={sourceScale}
                      onChange={(e) => setSourceScale(e.target.value)}
                      className="math-ltr w-full bg-transparent text-base font-bold text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.targetScale}
                  </span>
                  <div dir="ltr" className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5">
                    <span className="math-ltr whitespace-nowrap shrink-0 text-sm font-bold text-[var(--text-muted)]">1 :</span>
                    <NativeInput
                      dir="ltr"
                      inputMode="numeric"
                      value={targetScale}
                      onChange={(e) => setTargetScale(e.target.value)}
                      className="math-ltr w-full bg-transparent text-base font-bold text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSourceScale(targetScale);
                  setTargetScale(sourceScale);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3.5 py-2 text-xs font-bold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white transition"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>{t.units.swap}</span>
              </button>
            </div>

            <div className="space-y-3 lg:col-span-5 landscape:col-span-5">
              <div className="rounded-2xl border border-[#7C3AED] bg-[var(--bg-surface)] p-5 space-y-3">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.scale.targetPaperLen} (<span dir="ltr" className="math-ltr">1:{targetScale}</span>)
                </div>
                <div
                  dir="ltr"
                  data-testid="s2s-result"
                  className="math-ltr text-3xl font-bold text-[var(--text-primary)]"
                >
                  {Number.isFinite(s2sResult.targetLength)
                    ? `${formatNumber(s2sResult.targetLength, settings.decimals)} ${s2sUnit}`
                    : '—'}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5">
                  <span className="text-xs text-[var(--text-secondary)]">
                    {t.scale.underlyingReal}
                  </span>
                  <span dir="ltr" className="math-ltr text-sm font-bold text-[#A78BFA]">
                    {Number.isFinite(s2sResult.realMeters)
                      ? `${formatNumber(s2sResult.realMeters, settings.decimals)} m`
                      : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: AREAS (1:S^2) */}
        {subTab === 'areas' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-7 landscape:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="grid flex-1 grid-cols-2 gap-1.5 rounded-xl bg-[var(--bg-input)] p-1 border border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => {
                      setAreaDir('real-to-drawing');
                      setAreaInUnit('m2');
                      setAreaOutUnit('cm2');
                    }}
                    className={`min-h-[34px] rounded-lg px-2 py-1 text-xs font-bold transition ${
                      areaDir === 'real-to-drawing'
                        ? 'bg-[#7C3AED] text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {t.scale.areaRealToDrawing}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAreaDir('drawing-to-real');
                      setAreaInUnit('cm2');
                      setAreaOutUnit('m2');
                    }}
                    className={`min-h-[34px] rounded-lg px-2 py-1 text-xs font-bold transition ${
                      areaDir === 'drawing-to-real'
                        ? 'bg-[#7C3AED] text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {t.scale.areaDrawingToReal}
                  </button>
                </div>

                <span
                  dir="ltr"
                  className="math-ltr rounded-lg border border-[var(--accent-border)] bg-[var(--accent-tint)] px-2.5 py-1 text-xs font-bold text-[#A78BFA]"
                >
                  {t.scale.areaRuleBadge}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="col-span-2 block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.areaInput}
                  </span>
                  <NativeInput
                    dir="ltr"
                    inputMode="decimal"
                    value={areaInput}
                    onChange={(e) => setAreaInput(e.target.value)}
                    className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-lg font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.unit}
                  </span>
                  <select
                    dir="ltr"
                    value={areaInUnit}
                    onChange={(e) => setAreaInUnit(e.target.value as AreaScaleUnit)}
                    className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-2.5 text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  >
                    {AREA_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {areaUnitLabels[u]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.scale.scaleRatio}
                </span>
                <div dir="ltr" className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5">
                  <span className="math-ltr whitespace-nowrap shrink-0 text-sm font-bold text-[var(--text-muted)]">1 :</span>
                  <NativeInput
                    dir="ltr"
                    inputMode="numeric"
                    value={areaScaleText}
                    onChange={(e) => setAreaScaleText(e.target.value)}
                    className="math-ltr w-full bg-transparent text-base font-bold text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </label>
            </div>

            <div className="lg:col-span-5 landscape:col-span-5">
              <div className="rounded-2xl border border-[#7C3AED] bg-[var(--bg-surface)] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.areaResult}
                  </span>
                  <div dir="ltr" className="flex gap-1">
                    {AREA_UNITS.map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setAreaOutUnit(u)}
                        className={`math-ltr rounded-md px-2 py-1 text-xs font-bold ${
                          areaOutUnit === u
                            ? 'bg-[#7C3AED] text-white'
                            : 'bg-[var(--bg-input)] text-[var(--text-muted)]'
                        }`}
                      >
                        {areaUnitLabels[u]}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  dir="ltr"
                  data-testid="area-scale-result"
                  className="math-ltr text-3xl font-bold text-[var(--text-primary)]"
                >
                  {Number.isFinite(areaConverted)
                    ? `${formatNumber(areaConverted, settings.decimals)} ${areaUnitLabels[areaOutUnit]}`
                    : '—'}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div dir="ltr" className="math-ltr text-xs text-[var(--text-muted)]">
                    Factor: 1 : {Math.pow(Number(areaScaleText) || 0, 2).toLocaleString('en-US')}
                  </div>
                  <button
                    type="button"
                    disabled={!Number.isFinite(areaConverted)}
                    onClick={() =>
                      openSaveSheet({
                        defaultLabel: `${t.scale.tabs.areas} 1:${areaScaleText}`,
                        valueText: `${areaInput} ${areaUnitLabels[areaInUnit]} → ${formatNumber(areaConverted, settings.decimals)} ${areaUnitLabels[areaOutUnit]} (1:${areaScaleText})`,
                        numericValue: areaConverted,
                        unit: areaUnitLabels[areaOutUnit],
                        source: 'scale',
                      })
                    }
                    className="flex items-center gap-1 rounded-lg border border-[var(--accent-border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-bold text-[#A78BFA] hover:border-[#7C3AED] disabled:opacity-40"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    <span>{t.saveToProjectBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 4: SHEET FIT ADVISOR (A0-A4) */}
        {subTab === 'sheet-fit' && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            {/* Inputs */}
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-6 landscape:col-span-6">
              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.projectWidth}
                  </span>
                  <NativeInput
                    dir="ltr"
                    inputMode="decimal"
                    value={projWidth}
                    onChange={(e) => setProjWidth(e.target.value)}
                    className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5 text-base font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.projectLength}
                  </span>
                  <NativeInput
                    dir="ltr"
                    inputMode="decimal"
                    value={projLength}
                    onChange={(e) => setProjLength(e.target.value)}
                    className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5 text-base font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                </label>
              </div>

              {/* Paper size pills A0-A4 */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.scale.paperSize}
                </span>
                <div dir="ltr" className="grid grid-cols-5 gap-1.5">
                  {PAPER_IDS.map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setPaperSize(pid)}
                      className={`math-ltr min-h-[38px] rounded-xl border text-xs font-bold transition ${
                        paperSize === pid
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {pid}
                    </button>
                  ))}
                </div>
                <div dir="ltr" className="math-ltr text-[11px] text-[var(--text-muted)]">
                  {PAPER_SIZES_MM[paperSize].short} × {PAPER_SIZES_MM[paperSize].long} mm
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2 space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.orientation}
                  </span>
                  <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-input)] p-1 border border-[var(--border-subtle)]">
                    {(
                      [
                        { id: 'auto', label: t.scale.orientAuto },
                        { id: 'landscape', label: t.scale.orientLandscape },
                        { id: 'portrait', label: t.scale.orientPortrait },
                      ] as const
                    ).map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setOrientation(o.id)}
                        className={`min-h-[32px] rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                          orientation === o.id
                            ? 'bg-[#7C3AED] text-white'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.scale.marginMm}
                  </span>
                  <NativeInput
                    dir="ltr"
                    inputMode="numeric"
                    value={marginMm}
                    onChange={(e) => setMarginMm(e.target.value)}
                    className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-center text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Recommendation & Live SVG Paper Preview */}
            <div className="space-y-3 lg:col-span-6 landscape:col-span-6">
              <div className="rounded-2xl border border-[#7C3AED] bg-[var(--bg-surface)] p-4 space-y-3">
                {sheetFit.fits && sheetFit.recommendedScale ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">
                        {t.scale.recommendedScale}
                      </span>
                      <span
                        dir="ltr"
                        data-testid="sheet-fit-scale"
                        className="math-ltr rounded-xl bg-[#7C3AED] px-3 py-1 text-base font-extrabold text-white"
                      >
                        1:{sheetFit.recommendedScale}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2.5">
                        <div className="text-[var(--text-muted)]">{t.scale.drawnSize}</div>
                        <div dir="ltr" className="math-ltr mt-1 text-sm font-bold text-[var(--text-primary)]">
                          {formatNumber(sheetFit.drawnWidthCm, 1)} × {formatNumber(sheetFit.drawnLengthCm, 1)} cm
                        </div>
                      </div>
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2.5">
                        <div className="text-[var(--text-muted)]">{t.scale.utilization}</div>
                        <div dir="ltr" className="math-ltr mt-1 text-sm font-bold text-[#A78BFA]">
                          {formatNumber(sheetFit.utilizationPercent, 1)}%
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-semibold text-rose-300">
                    {t.scale.doesNotFit}
                  </div>
                )}

                {/* Live SVG Paper Preview */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {t.scale.paperPreview}
                  </div>
                  <div dir="ltr" className="flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[#0B0B0E] p-3">
                    {(() => {
                      const maxW = 240;
                      const maxH = 150;
                      const scaleSvg = Math.min(
                        maxW / sheetFit.paperWidthMm,
                        maxH / sheetFit.paperHeightMm
                      );
                      const svgW = sheetFit.paperWidthMm * scaleSvg;
                      const svgH = sheetFit.paperHeightMm * scaleSvg;
                      const safeM = Math.max(0, Number(marginMm) || 15) * scaleSvg;
                      const boxW = sheetFit.drawnWidthMm * scaleSvg;
                      const boxH = sheetFit.drawnHeightMm * scaleSvg;
                      const boxX = (svgW - boxW) / 2;
                      const boxY = (svgH - boxH) / 2;

                      return (
                        <svg
                          width={svgW + 24}
                          height={svgH + 24}
                          viewBox={`-12 -12 ${svgW + 24} ${svgH + 24}`}
                          aria-label={t.scale.paperPreview}
                        >
                          {/* Sheet Outline */}
                          <rect
                            x={0}
                            y={0}
                            width={svgW}
                            height={svgH}
                            rx={3}
                            fill="#141418"
                            stroke="#52525B"
                            strokeWidth={1.2}
                          />
                          {/* Margin Dashed Line */}
                          <rect
                            x={safeM}
                            y={safeM}
                            width={Math.max(1, svgW - 2 * safeM)}
                            height={Math.max(1, svgH - 2 * safeM)}
                            fill="none"
                            stroke="#71717A"
                            strokeWidth={0.9}
                            strokeDasharray="3 3"
                          />
                          {/* Centered Project Footprint */}
                          {sheetFit.fits && boxW > 0 && boxH > 0 && (
                            <g>
                              <rect
                                x={boxX}
                                y={boxY}
                                width={boxW}
                                height={boxH}
                                fill="#7C3AED"
                                fillOpacity={0.28}
                                stroke="#8B5CF6"
                                strokeWidth={1.5}
                              />
                              <text
                                x={svgW / 2}
                                y={svgH / 2 + 3}
                                textAnchor="middle"
                                fill="#E9D5FF"
                                fontSize="9"
                                fontWeight="700"
                                fontFamily="JetBrains Mono, monospace"
                              >
                                1:{sheetFit.recommendedScale}
                              </text>
                            </g>
                          )}
                        </svg>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
