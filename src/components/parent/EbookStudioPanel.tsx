import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  bulkSaveCustomActivityOverrides,
  clearAllCustomActivityOverrides,
  getCustomActivityOverride,
  getCustomActivityOverrides,
  getCustomEbookMeta,
  removeCustomActivityOverride,
  saveCustomActivityOverride,
  subscribeCustomEbookChanges,
} from '../../data/ebook/customActivityStore';
import { INTERACTIVE_TYPE_LABELS } from '../../data/ebook/ebookBuilder';
import { getActivityByPage } from '../../data/ebook/ebookCatalog';
import { AGE_GROUPS } from '../../data/phase1Structure';
import type { AgeGroup, InteractiveEngineType } from '../../types/app';
import {
  createSampleEbookTemplateJson,
  parseUploadedEbookFile,
  type ParsedEbookImportResult,
} from '../../utils/ebookImporter';

interface EbookStudioPanelProps {
  onPreviewActivity: (activityId: string, monthId: number) => void;
}

const ENGINE_OPTIONS = Object.entries(INTERACTIVE_TYPE_LABELS) as Array<
  [InteractiveEngineType, string]
>;

export const EbookStudioPanel: React.FC<EbookStudioPanelProps> = ({ onPreviewActivity }) => {
  const [storeVersion, setStoreVersion] = useState(0);
  const [selectedPage, setSelectedPage] = useState(1);

  // Upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseProgress, setParseProgress] = useState<{ current: number; total: number } | null>(null);
  const [pendingImport, setPendingImport] = useState<ParsedEbookImportResult | null>(null);
  const [uploadFeedback, setUploadFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Editor draft state
  const currentActivity = useMemo(() => {
    void storeVersion;
    return getActivityByPage(selectedPage) ?? getActivityByPage(1)!;
  }, [selectedPage, storeVersion]);

  const hasPageOverride = useMemo(() => {
    void storeVersion;
    return Boolean(getCustomActivityOverride(currentActivity.id));
  }, [currentActivity.id, storeVersion]);

  const [titleDraft, setTitleDraft] = useState(currentActivity.title);
  const [instructionsDraft, setInstructionsDraft] = useState(currentActivity.instructions);
  const [exampleDraft, setExampleDraft] = useState(currentActivity.example);
  const [stepsDraft, setStepsDraft] = useState(currentActivity.steps.join('\n'));
  const [objectivesDraft, setObjectivesDraft] = useState(
    currentActivity.learningObjectives.join('\n')
  );
  const [ageDraft, setAgeDraft] = useState<Exclude<AgeGroup, 'all'>>(currentActivity.ageGroup);
  const [engineDraft, setEngineDraft] = useState<InteractiveEngineType>(
    currentActivity.interactiveType
  );
  const [editorNotice, setEditorNotice] = useState<string>('');

  useEffect(() => {
    return subscribeCustomEbookChanges(() => setStoreVersion((v) => v + 1));
  }, []);

  useEffect(() => {
    setTitleDraft(currentActivity.title);
    setInstructionsDraft(currentActivity.instructions);
    setExampleDraft(currentActivity.example);
    setStepsDraft(currentActivity.steps.join('\n'));
    setObjectivesDraft(currentActivity.learningObjectives.join('\n'));
    setAgeDraft(currentActivity.ageGroup);
    setEngineDraft(currentActivity.interactiveType);
    setEditorNotice('');
  }, [currentActivity]);

  const allOverrides = useMemo(() => {
    void storeVersion;
    return getCustomActivityOverrides();
  }, [storeVersion]);

  const overrideCount = Object.keys(allOverrides).length;
  const ebookMeta = useMemo(() => {
    void storeVersion;
    return getCustomEbookMeta();
  }, [storeVersion]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsParsing(true);
    setUploadFeedback(null);
    setPendingImport(null);
    setParseProgress(null);

    try {
      const result = await parseUploadedEbookFile(file, (current, total) => {
        setParseProgress({ current, total });
      });

      if (result.matchedCount === 0) {
        setUploadFeedback({
          ok: false,
          text: 'No readable activity text was detected in this file. If your PDF is scanned images without selectable text, use the JSON template or Page Editor below.',
        });
      } else {
        setPendingImport(result);
      }
    } catch (err) {
      setUploadFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Failed to parse the uploaded eBook file.',
      });
    } finally {
      setIsParsing(false);
      setParseProgress(null);
      e.target.value = '';
    }
  };

  const handleApplyImport = () => {
    if (!pendingImport) return;
    const saved = bulkSaveCustomActivityOverrides(pendingImport.overrides, {
      sourceFileName: pendingImport.fileName,
      importedAt: new Date().toISOString(),
      importedCount: pendingImport.matchedCount,
    });
    setUploadFeedback({
      ok: true,
      text: `Applied ${saved} custom pages from "${pendingImport.fileName}"! Every page remains linked to its interactive workspace.`,
    });
    setPendingImport(null);
  };

  const handleSavePageEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const steps = stepsDraft
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const objectives = objectivesDraft
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    saveCustomActivityOverride(currentActivity.id, {
      title: titleDraft.trim() || currentActivity.title,
      instructions: instructionsDraft.trim() || currentActivity.instructions,
      example: exampleDraft.trim() || currentActivity.example,
      steps: steps.length > 0 ? steps : currentActivity.steps,
      learningObjectives:
        objectives.length > 0 ? objectives : currentActivity.learningObjectives,
      ageGroup: ageDraft,
      interactiveType: engineDraft,
      sourceLabel: 'Parent/Author Editor',
    });
    setEditorNotice(`Saved changes for Page ${currentActivity.pageNumber} (${titleDraft.trim()}).`);
  };

  const handleRevertPage = () => {
    removeCustomActivityOverride(currentActivity.id);
    setEditorNotice(`Restored Page ${currentActivity.pageNumber} to its built-in default content.`);
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([createSampleEbookTemplateJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '365-days-of-fun-ebook-template.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCustomBook = () => {
    const payload = JSON.stringify(
      {
        bookTitle: '365 Days of Fun – Custom eBook Overrides',
        exportedAt: new Date().toISOString(),
        overrides: allOverrides,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kidventure-custom-ebook.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Upload eBook PDF / TXT / JSON */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white">
              <FileUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Upload Your eBook PDF, Text, or JSON
              </h2>
              <p className="mt-1 text-sm text-slate-600 max-w-2xl">
                Upload your original <strong>365 Days of Fun</strong> PDF (or structured `.json` / `.txt` file) to populate activity titles, instructions, examples, and learning objectives while keeping all interactive workspaces connected.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              JSON Template
            </button>
            {overrideCount > 0 && (
              <button
                type="button"
                onClick={handleExportCustomBook}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 text-xs font-bold text-blue-800 hover:bg-blue-100 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Export Custom ({overrideCount})
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">
              {isParsing && parseProgress
                ? `Reading eBook page ${parseProgress.current} of ${parseProgress.total}...`
                : 'Select your eBook file (.pdf, .json, .txt, .md)'}
            </p>
            <p className="text-xs text-slate-600">
              Processed 100% privately inside your browser — files are never uploaded to external servers.
            </p>
            {ebookMeta && (
              <p className="text-xs font-semibold text-emerald-700">
                Active import: {ebookMeta.sourceFileName} ({overrideCount} custom pages active)
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.json,.txt,.md,application/pdf,application/json,text/plain"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={isParsing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              <FileText className="h-4 w-4" />
              {isParsing ? 'Reading Book...' : 'Choose eBook File'}
            </button>
            {overrideCount > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 text-xs font-bold text-red-700 hover:bg-red-50 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Book
              </button>
            )}
          </div>
        </div>

        {/* Pending Import Preview & Confirm */}
        {pendingImport && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">
                  Ready to Apply · {pendingImport.format.toUpperCase()} Parsed
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Found {pendingImport.matchedCount} activities in “{pendingImport.fileName}”
                </h3>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleApplyImport}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Apply to 365-Day Book
                </button>
                <button
                  type="button"
                  onClick={() => setPendingImport(null)}
                  className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {pendingImport.previewItems.slice(0, 6).map((item) => (
                <div
                  key={item.activityId}
                  className="rounded-xl border border-emerald-200/80 bg-white p-3"
                >
                  <p className="text-[11px] font-bold text-blue-700">Day {item.dayNumber}</p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-900 truncate">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 line-clamp-2">
                    {item.instructions}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {uploadFeedback && (
          <div
            role="status"
            className={`rounded-2xl border p-3.5 text-xs sm:text-sm font-semibold ${
              uploadFeedback.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            {uploadFeedback.text}
          </div>
        )}
      </section>

      {/* Section 2: Live 365-Day Page Editor */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-purple-600" />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Live Activity Page Editor (Pages 1–365)
              </h2>
              <p className="text-xs text-slate-500">
                Fine-tune any daily activity title, instructions, examples, steps, or interactive workspace type.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="studio-page-num" className="text-xs font-bold text-slate-600">
              Page:
            </label>
            <input
              id="studio-page-num"
              type="number"
              min={1}
              max={365}
              value={selectedPage}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (!Number.isNaN(n) && n >= 1 && n <= 365) setSelectedPage(n);
              }}
              className="w-20 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-900 tabular-nums"
            />
            <button
              type="button"
              onClick={() => onPreviewActivity(currentActivity.id, currentActivity.monthId)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 text-xs font-bold text-blue-800 hover:bg-blue-100 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Page {currentActivity.pageNumber}
            </button>
          </div>
        </div>

        <form onSubmit={handleSavePageEdit} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-800">
              {currentActivity.monthName} · Day {currentActivity.dayNumber}
            </span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
              {currentActivity.categoryLabel}
            </span>
            {hasPageOverride && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-2.5 py-1 font-bold text-purple-700">
                <Sparkles className="h-3 w-3" />
                Customized Page
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label htmlFor="edit-title" className="block text-xs font-bold text-slate-700">
                Activity Title
              </label>
              <input
                id="edit-title"
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                required
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="edit-age" className="block text-xs font-bold text-slate-700">
                Age Group
              </label>
              <select
                id="edit-age"
                value={ageDraft}
                onChange={(e) => setAgeDraft(e.target.value as Exclude<AgeGroup, 'all'>)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                {AGE_GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="edit-engine" className="block text-xs font-bold text-slate-700">
                Interactive Engine
              </label>
              <select
                id="edit-engine"
                value={engineDraft}
                onChange={(e) => setEngineDraft(e.target.value as InteractiveEngineType)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                {ENGINE_OPTIONS.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-instructions" className="block text-xs font-bold text-slate-700">
                Instructions
              </label>
              <textarea
                id="edit-instructions"
                rows={3}
                value={instructionsDraft}
                onChange={(e) => setInstructionsDraft(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-example" className="block text-xs font-bold text-slate-700">
                Example
              </label>
              <textarea
                id="edit-example"
                rows={3}
                value={exampleDraft}
                onChange={(e) => setExampleDraft(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-steps" className="block text-xs font-bold text-slate-700">
                Activity Steps (one per line)
              </label>
              <textarea
                id="edit-steps"
                rows={3}
                value={stepsDraft}
                onChange={(e) => setStepsDraft(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-objectives" className="block text-xs font-bold text-slate-700">
                Learning Objectives (one per line)
              </label>
              <textarea
                id="edit-objectives"
                rows={3}
                value={objectivesDraft}
                onChange={(e) => setObjectivesDraft(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
              >
                <Save className="h-4 w-4" />
                Save Page {currentActivity.pageNumber}
              </button>
              {hasPageOverride && (
                <button
                  type="button"
                  onClick={handleRevertPage}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore Default Page
                </button>
              )}
            </div>

            {editorNotice && (
              <p role="status" className="text-xs font-semibold text-emerald-700">
                {editorNotice}
              </p>
            )}
          </div>
        </form>
      </section>

      {/* Safe Confirm Clear All Overrides Modal */}
      {confirmClearAll && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-book-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
            <h3 id="clear-book-title" className="font-display text-lg font-bold text-slate-900">
              Restore Built-in 365-Day Book?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              This removes all {overrideCount} custom eBook overrides and restores the default 365-day curriculum. Child progress and stars are NOT affected.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  clearAllCustomActivityOverrides();
                  setConfirmClearAll(false);
                  setUploadFeedback({
                    ok: true,
                    text: 'Restored the built-in 365-day activity book.',
                  });
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
              >
                Restore Default
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
