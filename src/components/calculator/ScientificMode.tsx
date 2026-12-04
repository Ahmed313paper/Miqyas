import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Delete } from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { getCopy } from '../../utils/i18n';
import { evaluateScientific } from '../../utils/mathEngine';
import { HistoryPanel, NaturalMathDisplay } from './NaturalMathDisplay';

interface ScientificModeProps {
  injectedValue?: number | null;
  onConsumeInjected?: () => void;
}

export const ScientificMode: React.FC<ScientificModeProps> = ({
  injectedValue,
  onConsumeInjected,
}) => {
  const {
    settings,
    updateSettings,
    history,
    pushHistory,
    wipeHistory,
    sendValueToTab,
    showToast,
  } = useAppBridge();
  const t = getCopy(settings.language);

  const [expression, setExpression] = useState<string>('');
  const [finalResult, setFinalResult] = useState<{
    value: number;
    dec: string;
    frac: string;
    eng: string;
  } | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [displayMode, setDisplayMode] = useState<'DEC' | 'FRAC' | 'ENG'>('DEC');
  const [shiftActive, setShiftActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showMobileHistory, setShowMobileHistory] = useState(false);
  const [lastAns, setLastAns] = useState<number>(0);

  useEffect(() => {
    if (injectedValue !== null && injectedValue !== undefined && Number.isFinite(injectedValue)) {
      setExpression(String(injectedValue));
      setFinalResult(null);
      setErrorText(null);
      onConsumeInjected?.();
    }
  }, [injectedValue, onConsumeInjected]);

  const liveEval = useMemo(() => {
    if (!expression.trim()) return null;
    return evaluateScientific(expression, settings.angleUnit, settings.decimals);
  }, [expression, settings.angleUnit, settings.decimals]);

  const currentNumericValue = useMemo(() => {
    if (finalResult) return finalResult.value;
    if (liveEval?.ok && liveEval.value !== undefined) return liveEval.value;
    return null;
  }, [finalResult, liveEval]);

  const formattedFinal = useMemo(() => {
    if (!finalResult) return null;
    if (displayMode === 'FRAC') return finalResult.frac;
    if (displayMode === 'ENG') return finalResult.eng;
    return finalResult.dec;
  }, [finalResult, displayMode]);

  const formattedPreview = useMemo(() => {
    if (!liveEval?.ok) return '';
    if (displayMode === 'FRAC') return liveEval.fractionText || '';
    if (displayMode === 'ENG') return liveEval.engText || '';
    return liveEval.formatted || '';
  }, [liveEval, displayMode]);

  const appendToken = useCallback(
    (token: string) => {
      setErrorText(null);
      setExpression((prev) => {
        if (finalResult !== null) {
          setFinalResult(null);
          if (/^[+\-*/^]$/.test(token)) {
            return `${finalResult.value}${token}`;
          }
          return token;
        }
        return prev + token;
      });
    },
    [finalResult]
  );

  const handleBackspace = useCallback(() => {
    setErrorText(null);
    setFinalResult(null);
    setExpression((prev) => {
      const fnMatch = prev.match(/(asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|sqrt|cbrt|log10|log|ln|abs|nCr|nPr)\($/);
      if (fnMatch) {
        return prev.slice(0, prev.length - fnMatch[0].length);
      }
      return prev.slice(0, -1);
    });
  }, []);

  const handleClear = useCallback(() => {
    setExpression('');
    setFinalResult(null);
    setErrorText(null);
  }, []);

  const handleEvaluate = useCallback(() => {
    if (!expression.trim()) return;
    const res = evaluateScientific(expression, settings.angleUnit, settings.decimals);
    if (!res.ok || res.value === undefined) {
      setErrorText(res.error || 'Syntax Error');
      return;
    }
    setErrorText(null);
    const entry = {
      value: res.value,
      dec: res.formatted || String(res.value),
      frac: res.fractionText || String(res.value),
      eng: res.engText || String(res.value),
    };
    setFinalResult(entry);
    setLastAns(res.value);
    void pushHistory(expression, res.value, entry.dec, 'scientific');
  }, [expression, settings.angleUnit, settings.decimals, pushHistory]);

  // Rule 5: Full Desktop Physical Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return;

      if (/^[0-9.]$/.test(e.key)) {
        e.preventDefault();
        appendToken(e.key);
      } else if (['+', '-', '*', '/', '^', '(', ')', '%', ','].includes(e.key)) {
        e.preventDefault();
        appendToken(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appendToken, handleEvaluate, handleBackspace, handleClear]);

  const handleCopy = () => {
    if (currentNumericValue === null) return;
    const text = formattedFinal ?? formattedPreview ?? String(currentNumericValue);
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    showToast(t.copiedToast);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const sciKeys = shiftActive
    ? [
        { label: 'asin', token: 'asin(' },
        { label: 'acos', token: 'acos(' },
        { label: 'atan', token: 'atan(' },
        { label: 'eˣ', token: 'exp(' },
        { label: '10ˣ', token: '10^(' },
        { label: 'sinh', token: 'sinh(' },
        { label: 'cosh', token: 'cosh(' },
        { label: 'tanh', token: 'tanh(' },
        { label: '∛', token: 'cbrt(' },
        { label: 'x³', token: '^3' },
        { label: 'n!', token: '!' },
        { label: 'nCr', token: 'nCr(' },
        { label: 'nPr', token: 'nPr(' },
        { label: 'abs', token: 'abs(' },
        { label: ',', token: ',' },
      ]
    : [
        { label: 'sin', token: 'sin(' },
        { label: 'cos', token: 'cos(' },
        { label: 'tan', token: 'tan(' },
        { label: 'ln', token: 'ln(' },
        { label: 'log', token: 'log(' },
        { label: '√', token: 'sqrt(' },
        { label: 'x²', token: '^2' },
        { label: 'xʸ', token: '^' },
        { label: '(', token: '(' },
        { label: ')', token: ')' },
        { label: 'π', token: 'pi' },
        { label: 'e', token: 'e' },
        { label: '%', token: '%' },
        { label: 'Ans', token: String(lastAns) },
        { label: '1/x', token: '^(-1)' },
      ];

  const mainGrid = [
    { label: '7', type: 'num', action: () => appendToken('7') },
    { label: '8', type: 'num', action: () => appendToken('8') },
    { label: '9', type: 'num', action: () => appendToken('9') },
    { label: 'DEL', type: 'del', action: handleBackspace },
    { label: 'AC', type: 'ac', action: handleClear },

    { label: '4', type: 'num', action: () => appendToken('4') },
    { label: '5', type: 'num', action: () => appendToken('5') },
    { label: '6', type: 'num', action: () => appendToken('6') },
    { label: '×', type: 'op', action: () => appendToken('*') },
    { label: '÷', type: 'op', action: () => appendToken('/') },

    { label: '1', type: 'num', action: () => appendToken('1') },
    { label: '2', type: 'num', action: () => appendToken('2') },
    { label: '3', type: 'num', action: () => appendToken('3') },
    { label: '+', type: 'op', action: () => appendToken('+') },
    { label: '−', type: 'op', action: () => appendToken('-') },

    { label: '0', type: 'num', action: () => appendToken('0') },
    { label: '.', type: 'num', action: () => appendToken('.') },
    { label: 'EXP', type: 'fn', action: () => appendToken('e') },
    { label: '=', type: 'eq', span: 2, action: handleEvaluate },
  ];

  return (
    <div className="grid h-full grid-cols-1 gap-3 landscape:grid-cols-12 lg:grid-cols-12">
      {/* Display & Desktop/Landscape History Side */}
      <div className="flex flex-col gap-3 landscape:col-span-5 lg:col-span-5 min-h-0">
        <NaturalMathDisplay
          expression={expression}
          previewText={formattedPreview}
          finalResult={formattedFinal}
          errorText={errorText}
          angleUnit={settings.angleUnit}
          displayMode={displayMode}
          shiftActive={shiftActive}
          onToggleAngle={() =>
            void updateSettings({ angleUnit: settings.angleUnit === 'DEG' ? 'RAD' : 'DEG' })
          }
          onToggleFraction={() =>
            setDisplayMode((prev) => (prev === 'FRAC' ? 'DEC' : 'FRAC'))
          }
          onToggleEng={() =>
            setDisplayMode((prev) => (prev === 'ENG' ? 'DEC' : 'ENG'))
          }
          onToggleShift={() => setShiftActive((s) => !s)}
          onCopyResult={handleCopy}
          onSendToTab={(tab) => {
            if (currentNumericValue !== null) {
              sendValueToTab(tab, currentNumericValue, undefined, 'calculator');
            }
          }}
          hasNumericResult={currentNumericValue !== null}
          copied={copied}
          labels={t.calc}
          historyOpenMobile={showMobileHistory}
          onToggleHistoryMobile={() => setShowMobileHistory((v) => !v)}
          historyCount={history.length}
          historyLabel={t.calc.history}
        />

        {/* Mobile History Drawer (toggled) */}
        {showMobileHistory && (
          <div className="lg:hidden landscape:hidden max-h-48 min-h-[140px]">
            <HistoryPanel
              history={history}
              onSelect={(item) => {
                setExpression(item.expression);
                setFinalResult(null);
                setShowMobileHistory(false);
              }}
              onClear={() => void wipeHistory()}
              onSendToUnits={(val) => sendValueToTab('units', val, undefined, 'history')}
              emptyText={t.calc.noHistory}
              title={t.calc.history}
              clearLabel={t.calc.clearHistory}
              sendLabel={t.calc.sendToUnits}
            />
          </div>
        )}

        {/* Always-visible History Panel in Landscape & Desktop */}
        <div className="hidden landscape:flex lg:flex flex-1 min-h-0 flex-col">
          <HistoryPanel
            history={history}
            onSelect={(item) => {
              setExpression(item.expression);
              setFinalResult(null);
            }}
            onClear={() => void wipeHistory()}
            onSendToUnits={(val) => sendValueToTab('units', val, undefined, 'history')}
            emptyText={t.calc.noHistory}
            title={t.calc.history}
            clearLabel={t.calc.clearHistory}
            sendLabel={t.calc.sendToUnits}
          />
        </div>
      </div>

      {/* Scientific Keypad Side (dir="ltr" so numeric keypad 7-8-9 stays standard left-to-right) */}
      <div
        dir="ltr"
        className="short-landscape-keypad-grid flex flex-col gap-1.5 sm:gap-2 landscape:col-span-7 lg:col-span-7 justify-end lg:justify-center"
      >
        {/* Scientific Function Grid (5 columns x 3 rows) */}
        <div className="short-landscape-keypad-grid grid grid-cols-5 gap-1.5 sm:gap-2">
          {sciKeys.map((key) => (
            <button
              key={key.label}
              type="button"
              onClick={() => {
                appendToken(key.token);
                if (shiftActive) setShiftActive(false);
              }}
              className={`calc-key short-landscape-sci-key min-h-[38px] sm:min-h-[42px] lg:min-h-[48px] rounded-xl border text-xs sm:text-sm font-semibold transition active:scale-[0.97] ${
                shiftActive
                  ? 'border-[var(--accent-border)] bg-[var(--accent-tint)] text-[#C4B5FD]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
              }`}
            >
              {key.label}
            </button>
          ))}
        </div>

        {/* Standard 5-column Casio-style Numeric & Operator Grid */}
        <div className="short-landscape-keypad-grid grid grid-cols-5 gap-1.5 sm:gap-2">
          {mainGrid.map((btn) => {
            const baseClass =
              'calc-key short-landscape-num-key min-h-[44px] sm:min-h-[52px] lg:min-h-[58px] rounded-xl font-bold transition active:scale-[0.97] flex items-center justify-center';
            let colorClass =
              'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:brightness-110 text-lg';

            if (btn.type === 'op') {
              colorClass =
                'bg-[var(--accent-tint)] text-[#A78BFA] border border-[var(--accent-border)] hover:bg-[#7C3AED] hover:text-white text-xl';
            } else if (btn.type === 'del') {
              colorClass =
                'bg-amber-500/15 text-amber-400 border border-amber-500/25 hover:bg-amber-500/25 text-xs';
            } else if (btn.type === 'ac') {
              colorClass =
                'bg-rose-500/15 text-rose-400 border border-rose-500/25 hover:bg-rose-500/25 text-xs font-extrabold';
            } else if (btn.type === 'eq') {
              colorClass =
                'bg-[#7C3AED] text-white hover:bg-[#6D28D9] shadow-lg shadow-[#7C3AED]/25 text-2xl';
            } else if (btn.type === 'fn') {
              colorClass =
                'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)] text-xs';
            }

            return (
              <button
                key={btn.label}
                type="button"
                onClick={btn.action}
                aria-label={btn.label === 'DEL' ? 'Backspace' : btn.label}
                className={`${baseClass} ${colorClass} ${btn.span === 2 ? 'col-span-2' : ''}`}
              >
                {btn.label === 'DEL' ? <Delete className="h-4 w-4" /> : btn.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
