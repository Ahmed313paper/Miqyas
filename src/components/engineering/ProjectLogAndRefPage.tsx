import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Compass,
  Copy,
  FolderPlus,
  Plus,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { NativeInput } from '../ui/NativeInput';
import { getCopy } from '../../utils/i18n';
import { ARCHITECTURAL_STANDARDS } from '../../utils/standardsData';

interface ProjectLogAndRefPageProps {
  onBack: () => void;
}

type LogRefTab = 'log' | 'ref';

export const ProjectLogAndRefPage: React.FC<ProjectLogAndRefPageProps> = ({ onBack }) => {
  const {
    settings,
    projects,
    addProject,
    saveToProject,
    removeProjectItem,
    removeProject,
    sendValueToTab,
    showToast,
  } = useAppBridge();
  const t = getCopy(settings.language);
  const isRtl = settings.language === 'ar';
  const pl = t.engineering.projectLog;

  const [subTab, setSubTab] = useState<LogRefTab>('log');
  const [selectedProjId, setSelectedProjId] = useState<string>(projects[0]?.id ?? '');
  const [newProjName, setNewProjName] = useState('');
  const [newProjScale, setNewProjScale] = useState('1:100');
  const [manualLabel, setManualLabel] = useState('');
  const [manualValue, setManualValue] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Reference Search & Accordion State
  const [refQuery, setRefQuery] = useState('');
  const [openCatId, setOpenCatId] = useState<string>('iso_paper');

  const activeProject = useMemo(
    () => projects.find((p) => p.id === selectedProjId) ?? projects[0],
    [projects, selectedProjId]
  );

  const handleCreateProject = async () => {
    if (!newProjName.trim()) return;
    const updated = await addProject(newProjName.trim(), newProjScale.trim() || '1:100');
    if (updated[0]) {
      setSelectedProjId(updated[0].id);
    }
    setNewProjName('');
  };

  const handleAddManual = async () => {
    if (!activeProject || !manualValue.trim()) return;
    await saveToProject(activeProject.id, {
      label: manualLabel.trim() || (isRtl ? 'قياس يدوي' : 'Manual Entry'),
      valueText: manualValue.trim(),
      source: 'manual',
    });
    setManualLabel('');
    setManualValue('');
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    showToast(t.copiedToast);
    window.setTimeout(() => setCopiedId((p) => (p === id ? null : p)), 1300);
  };

  const buildReportText = () => {
    if (!activeProject) return '';
    const header = `${t.brandTitle} — ${activeProject.name} (${activeProject.defaultScale})\n----------------------------------------`;
    const lines = activeProject.items.map(
      (it, idx) => `${idx + 1}. [${pl.sourceNames[it.source]}] ${it.label}: ${it.valueText}`
    );
    return `${header}\n${lines.join('\n')}`;
  };

  const handlePrintExport = () => {
    if (!activeProject) return;
    const htmlContent = `<!doctype html>
<html dir="${isRtl ? 'rtl' : 'ltr'}" lang="${settings.language}">
<head><meta charset="utf-8"><title>${activeProject.name}</title>
<style>body{font-family:system-ui,sans-serif;padding:24px;color:#111}h1{font-size:20px;margin-bottom:4px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #ccc;padding:8px 10px;text-align:start;font-size:13px}th{background:#f4f0ff;color:#4c1d95}.ltr{direction:ltr;display:inline-block;font-family:monospace}</style>
</head><body>
<h1>${activeProject.name} (${activeProject.defaultScale})</h1>
<p>${t.brandTitle} — ${new Date().toLocaleDateString()}</p>
<table><thead><tr><th>#</th><th>Source</th><th>Label</th><th>Value</th></tr></thead>
<tbody>${activeProject.items
      .map(
        (it, i) =>
          `<tr><td>${i + 1}</td><td>${pl.sourceNames[it.source]}</td><td>${it.label}</td><td><span class="ltr">${it.valueText}</span></td></tr>`
      )
      .join('')}</tbody></table>
</body></html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `miqyas-${activeProject.name.replace(/\s+/g, '-')}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(t.copiedToast);
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      try {
        window.print();
      } catch {
        // Ignore blocked print dialogs in sandboxed iframes
      }
    }
  };

  const filteredStandards = useMemo(() => {
    const q = refQuery.trim().toLowerCase();
    if (!q) return ARCHITECTURAL_STANDARDS;
    return ARCHITECTURAL_STANDARDS.map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (it) =>
          it.labelAr.toLowerCase().includes(q) ||
          it.labelEn.toLowerCase().includes(q) ||
          it.valueText.toLowerCase().includes(q)
      ),
    })).filter((cat) => cat.items.length > 0);
  }, [refQuery]);

  return (
    <div
      data-testid="project-log-page"
      className="mx-auto flex h-full w-full max-w-6xl flex-col gap-2.5 p-3 sm:p-4 max-md:landscape:gap-1.5 max-md:landscape:p-2"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 max-md:landscape:py-1 shrink-0">
        <button
          type="button"
          onClick={onBack}
          data-testid="project-log-back-btn"
          className="flex min-h-[36px] max-md:landscape:min-h-[30px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 max-md:landscape:py-1 text-xs font-bold text-[var(--text-primary)] hover:border-[#7C3AED] transition"
        >
          {isRtl ? <ArrowRight className="h-4 w-4 text-[#A78BFA]" /> : <ArrowLeft className="h-4 w-4 text-[#A78BFA]" />}
          <span>{t.engineering.back}</span>
        </button>
        <h1 className="truncate text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
          {t.engineering.cards.handbookTitle}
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
          aria-selected={subTab === 'log'}
          data-testid="tab-project-log"
          onClick={() => setSubTab('log')}
          className={`min-h-[36px] max-md:landscape:min-h-[30px] rounded-xl px-3 py-1 text-xs sm:text-sm font-bold ${
            subTab === 'log' ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-secondary)]'
          }`}
        >
          {pl.tabLog}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'ref'}
          data-testid="tab-standards-ref"
          onClick={() => setSubTab('ref')}
          className={`min-h-[36px] max-md:landscape:min-h-[30px] rounded-xl px-3 py-1 text-xs sm:text-sm font-bold ${
            subTab === 'ref' ? 'bg-[#7C3AED] text-white' : 'text-[var(--text-secondary)]'
          }`}
        >
          {pl.tabRef}
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 min-h-0 overflow-y-auto scroll-region pb-2">
        {subTab === 'log' ? (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
            {/* Left/Start: Project Switcher & New Project + Manual Note */}
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 landscape:col-span-5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {pl.activeProject}
                  </span>
                  {projects.length > 1 && activeProject && (
                    <button
                      type="button"
                      onClick={() => void removeProject(activeProject.id)}
                      className="text-[11px] font-bold text-rose-400 hover:underline"
                    >
                      {pl.deleteProject}
                    </button>
                  )}
                </div>
                <select
                  value={activeProject?.id ?? ''}
                  onChange={(e) => setSelectedProjId(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5 text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.items.length})
                    </option>
                  ))}
                </select>
              </div>

              {/* Create Project */}
              <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {pl.createProject}
                </span>
                <div className="flex gap-1.5">
                  <NativeInput
                    inputMode="text"
                    numeric={false}
                    value={newProjName}
                    onChange={(e) => setNewProjName(e.target.value)}
                    onEnter={() => void handleCreateProject()}
                    placeholder={pl.newProjectPlaceholder}
                    className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                  <NativeInput
                    dir="ltr"
                    inputMode="text"
                    numeric={false}
                    value={newProjScale}
                    onChange={(e) => setNewProjScale(e.target.value)}
                    onEnter={() => void handleCreateProject()}
                    placeholder={pl.defaultScalePlaceholder}
                    className="math-ltr w-16 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2 py-2 text-center text-xs font-bold text-[#A78BFA] focus:border-[#7C3AED] focus:outline-none"
                  />
                  <button
                    type="button"
                    data-testid="create-project-btn"
                    aria-label={pl.newProjectPlaceholder}
                    onClick={() => void handleCreateProject()}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
                  >
                    <FolderPlus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Add Manual Measurement */}
              <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {pl.addManualLabel}
                </span>
                <NativeInput
                  inputMode="text"
                  numeric={false}
                  value={manualLabel}
                  onChange={(e) => setManualLabel(e.target.value)}
                  placeholder={pl.manualLabelPlaceholder}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                />
                <div className="flex gap-1.5">
                  <NativeInput
                    inputMode="text"
                    numeric={false}
                    dir={manualValue ? 'ltr' : undefined}
                    value={manualValue}
                    onChange={(e) => setManualValue(e.target.value)}
                    onEnter={() => void handleAddManual()}
                    placeholder={pl.manualValPlaceholder}
                    className={`${manualValue ? 'math-ltr font-bold' : ''} min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none`}
                  />
                  <button
                    type="button"
                    onClick={() => void handleAddManual()}
                    className="flex min-h-[36px] items-center gap-1 rounded-xl bg-[var(--accent-tint)] border border-[var(--accent-border)] px-3 text-xs font-bold text-[#C4B5FD] hover:bg-[#7C3AED] hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{pl.addBtn}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right/End: Saved Items List + Report Actions */}
            <div className="space-y-3 lg:col-span-7 landscape:col-span-7">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!activeProject || activeProject.items.length === 0}
                  onClick={() => handleCopyText('full-report', buildReportText())}
                  className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] disabled:opacity-40"
                >
                  {copiedId === 'full-report' ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>{pl.copyFullReport}</span>
                </button>
                <button
                  type="button"
                  disabled={!activeProject || activeProject.items.length === 0}
                  onClick={handlePrintExport}
                  className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#6D28D9] disabled:opacity-40"
                >
                  <Printer className="h-4 w-4" />
                  <span>{pl.printExportSheet}</span>
                </button>
              </div>

              <div className="space-y-2">
                {!activeProject || activeProject.items.length === 0 ? (
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-muted)]">
                    {pl.emptyProject}
                  </div>
                ) : (
                  activeProject.items.map((item) => (
                    <div
                      key={item.id}
                      data-testid="project-log-item"
                      className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md border border-[var(--accent-border)] bg-[var(--accent-tint)] px-2 py-0.5 text-[10px] font-bold text-[#C4B5FD]">
                            {pl.sourceNames[item.source]}
                          </span>
                          <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                            {item.label}
                          </span>
                        </div>
                        <div dir="ltr" className="math-ltr mt-1 text-sm font-extrabold text-white">
                          {item.valueText}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label="Copy item"
                          onClick={() => handleCopyText(item.id, item.valueText)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-white"
                        >
                          {copiedId === item.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label="Delete item"
                          onClick={() => void removeProjectItem(activeProject.id, item.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : (
          /* SUB-TAB 2: OFFLINE POCKET ARCHITECTURAL STANDARDS */
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <NativeInput
                inputMode="text"
                numeric={false}
                value={refQuery}
                onChange={(e) => setRefQuery(e.target.value)}
                placeholder={pl.searchRefPlaceholder}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 ps-10 pe-4 text-xs sm:text-sm text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div className="space-y-2.5">
              {filteredStandards.map((cat) => {
                const isOpen = refQuery.trim().length > 0 || openCatId === cat.id;
                return (
                  <div
                    key={cat.id}
                    className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenCatId(isOpen && !refQuery.trim() ? '' : cat.id)}
                      className="flex w-full items-center justify-between px-4 py-3 text-start hover:bg-white/[0.02]"
                    >
                      <span className="text-sm font-extrabold text-[var(--text-primary)]">
                        {isRtl ? cat.titleAr : cat.titleEn}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#A78BFA] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                        {cat.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
                          >
                            <span className="text-xs font-semibold text-[var(--text-secondary)]">
                              {isRtl ? item.labelAr : item.labelEn}
                            </span>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                dir="ltr"
                                onClick={() => handleCopyText(item.id, item.valueText)}
                                className="math-ltr flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-1 text-xs font-bold text-white hover:border-[#7C3AED]"
                              >
                                {copiedId === item.id ? (
                                  <Check className="h-3 w-3 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3 w-3 text-[var(--text-muted)]" />
                                )}
                                <span>{item.valueText}</span>
                              </button>

                              {item.scaleValue !== undefined && item.scaleUnit && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    sendValueToTab(
                                      'scale',
                                      item.scaleValue!,
                                      item.scaleUnit!,
                                      'handbook',
                                      'linear'
                                    )
                                  }
                                  className="flex items-center gap-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-tint)] px-2 py-1 text-[11px] font-bold text-[#C4B5FD] hover:bg-[#7C3AED] hover:text-white"
                                >
                                  <Compass className="h-3 w-3" />
                                  <span>{pl.sendToScaleShort}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
