import React, { useEffect, useState } from 'react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { CalculatorSubMode } from '../../types/miqyas';
import { getCopy } from '../../utils/i18n';
import { CalculusMode } from './CalculusMode';
import { EquationsMode } from './EquationsMode';
import { MatricesMode } from './MatricesMode';
import { ScientificMode } from './ScientificMode';

export const CalculatorView: React.FC = () => {
  const { settings, bridgedValue, clearBridgedValue } = useAppBridge();
  const t = getCopy(settings.language);
  const [subMode, setSubMode] = useState<CalculatorSubMode>('scientific');
  const [injected, setInjected] = useState<number | null>(null);

  useEffect(() => {
    if (bridgedValue && bridgedValue.source !== 'calculator') {
      setSubMode('scientific');
      setInjected(bridgedValue.value);
      clearBridgedValue();
    }
  }, [bridgedValue, clearBridgedValue]);

  const modes: { id: CalculatorSubMode; label: string }[] = [
    { id: 'scientific', label: t.calc.scientific },
    { id: 'equations', label: t.calc.equations },
    { id: 'calculus', label: t.calc.calculus },
    { id: 'matrices', label: t.calc.matrices },
  ];

  return (
    <div className="short-landscape-calc-wrap mx-auto flex h-full w-full max-w-6xl flex-col gap-3 p-3 sm:p-4">
      {/* 4 Clean Mode Pills */}
      <div
        role="tablist"
        aria-label="Calculator Modes"
        className="flex items-center gap-1.5 overflow-x-auto scroll-x-region rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shrink-0"
      >
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={subMode === m.id}
            onClick={() => setSubMode(m.id)}
            className={`short-landscape-tab flex-1 min-h-[38px] rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              subMode === m.id
                ? 'bg-[#7C3AED] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Mode Content */}
      <div className="flex-1 min-h-0 overflow-y-auto scroll-region pb-2">
        {subMode === 'scientific' && (
          <ScientificMode
            injectedValue={injected}
            onConsumeInjected={() => setInjected(null)}
          />
        )}
        {subMode === 'equations' && <EquationsMode />}
        {subMode === 'calculus' && <CalculusMode />}
        {subMode === 'matrices' && <MatricesMode />}
      </div>
    </div>
  );
};
