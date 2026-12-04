import React, { useEffect, useState } from 'react';
import { BookmarkCheck, FolderPlus, X } from 'lucide-react';
import { useAppBridge } from '../context/AppBridgeContext';
import { NativeInput } from './ui/NativeInput';
import { getCopy } from '../utils/i18n';

export const SaveToProjectSheet: React.FC = () => {
  const {
    settings,
    projects,
    addProject,
    saveToProject,
    saveSheetPayload,
    closeSaveSheet,
  } = useAppBridge();
  const t = getCopy(settings.language);
  const pl = t.engineering.projectLog;

  const [selectedId, setSelectedId] = useState<string>('');
  const [label, setLabel] = useState<string>('');
  const [newProjName, setNewProjName] = useState<string>('');

  useEffect(() => {
    if (saveSheetPayload) {
      setLabel(saveSheetPayload.defaultLabel);
      setSelectedId((prev) =>
        projects.some((p) => p.id === prev) ? prev : (projects[0]?.id ?? '')
      );
      setNewProjName('');
    }
  }, [saveSheetPayload, projects]);

  if (!saveSheetPayload) return null;

  const handleSave = async () => {
    let targetId = selectedId || projects[0]?.id || '';
    if (newProjName.trim()) {
      const updated = await addProject(newProjName.trim(), '1:100');
      if (updated[0]) targetId = updated[0].id;
    }
    if (!targetId) return;
    await saveToProject(targetId, {
      label: label.trim() || saveSheetPayload.defaultLabel,
      valueText: saveSheetPayload.valueText,
      numericValue: saveSheetPayload.numericValue,
      unit: saveSheetPayload.unit,
      source: saveSheetPayload.source,
    });
    closeSaveSheet();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={pl.quickSaveTitle}
      data-testid="save-to-project-sheet"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSaveSheet();
      }}
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookmarkCheck className="h-5 w-5 text-[#A78BFA]" />
            <h2 className="text-base font-extrabold text-[var(--text-primary)]">
              {pl.quickSaveTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSaveSheet}
            aria-label={pl.cancel}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Preview Pill */}
        <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3.5 py-2.5">
          <div className="text-[11px] font-semibold text-[#C4B5FD]">
            {pl.sourceNames[saveSheetPayload.source]}
          </div>
          <div dir="ltr" className="math-ltr mt-0.5 text-sm font-extrabold text-white">
            {saveSheetPayload.valueText}
          </div>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {pl.itemLabel}
          </span>
          <NativeInput
            inputMode="text"
            numeric={false}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onEnter={() => void handleSave()}
            placeholder={pl.itemLabelPlaceholder}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {pl.chooseProject}
          </span>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
            <FolderPlus className="h-3.5 w-3.5 text-[#A78BFA]" />
            <span>{pl.orCreateProject}</span>
          </span>
          <NativeInput
            inputMode="text"
            numeric={false}
            value={newProjName}
            onChange={(e) => setNewProjName(e.target.value)}
            onEnter={() => void handleSave()}
            placeholder={pl.newProjectPlaceholder}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-xs text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
          />
        </label>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={closeSaveSheet}
            className="min-h-[42px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-bold text-[var(--text-secondary)] hover:text-white"
          >
            {pl.cancel}
          </button>
          <button
            type="button"
            data-testid="confirm-save-project"
            onClick={() => void handleSave()}
            className="min-h-[42px] flex-1 rounded-xl bg-[#7C3AED] text-xs font-bold text-white hover:bg-[#6D28D9]"
          >
            {pl.confirmSave}
          </button>
        </div>
      </div>
    </div>
  );
};
