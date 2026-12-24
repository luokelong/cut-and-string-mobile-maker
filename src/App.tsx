import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  MobileCraftCanvas,
  extractCharmLetters,
} from './components/MobileCraftCanvas';
import {
  CENTERPIECE_OPTIONS,
  CHARM_SET_OPTIONS,
  CRAFT_PRESETS,
  THEME_OPTIONS,
} from './components/mobileThemes';
import type {
  CenterpieceId,
  CharmCount,
  CharmSetId,
  HostContext,
  HostTier,
  PaperSize,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

interface MobileCraftFormState extends Record<string, unknown> {
  centerpieceId: CenterpieceId;
  charmSetId: CharmSetId;
  charmCount: CharmCount;
  charmText: string;
  sheetTitle: string;
  showCutLines: boolean;
  showPunchHoles: boolean;
  includeExtensionPage: boolean;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const TOOL_SLUG = 'cut-and-string-mobile-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const DEFAULT_FORM_STATE: MobileCraftFormState = {
  centerpieceId: 'winter-fox',
  charmSetId: 'snowflakes',
  charmCount: 5,
  charmText: '',
  sheetTitle: 'Winter Fox Hanging Mobile',
  showCutLines: true,
  showPunchHoles: true,
  includeExtensionPage: false,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_CENTERPIECE_IDS = new Set<CenterpieceId>(
  CENTERPIECE_OPTIONS.map((option) => option.id)
);
const VALID_CHARM_SET_IDS = new Set<CharmSetId>(
  CHARM_SET_OPTIONS.map((option) => option.id)
);
const VALID_THEME_IDS = new Set<ThemeId>(
  THEME_OPTIONS.map((option) => option.id)
);
const PRESET_DEFAULT_TITLES = new Set<string>(
  CRAFT_PRESETS.map((preset) => preset.defaultTitle)
);

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: MobileCraftFormState
): MobileCraftFormState {
  const centerpieceId: CenterpieceId =
    typeof raw.centerpieceId === 'string' &&
    VALID_CENTERPIECE_IDS.has(raw.centerpieceId as CenterpieceId)
      ? (raw.centerpieceId as CenterpieceId)
      : defaults.centerpieceId;

  const charmSetId: CharmSetId =
    typeof raw.charmSetId === 'string' &&
    VALID_CHARM_SET_IDS.has(raw.charmSetId as CharmSetId)
      ? (raw.charmSetId as CharmSetId)
      : defaults.charmSetId;

  const charmCount: CharmCount =
    raw.charmCount === 3 || raw.charmCount === 4 || raw.charmCount === 5
      ? raw.charmCount
      : defaults.charmCount;

  const charmText =
    typeof raw.charmText === 'string'
      ? raw.charmText.slice(0, 14)
      : defaults.charmText;

  const sheetTitle =
    typeof raw.sheetTitle === 'string'
      ? raw.sheetTitle.slice(0, 60)
      : defaults.sheetTitle;

  const showCutLines =
    typeof raw.showCutLines === 'boolean'
      ? raw.showCutLines
      : defaults.showCutLines;

  const showPunchHoles =
    typeof raw.showPunchHoles === 'boolean'
      ? raw.showPunchHoles
      : defaults.showPunchHoles;

  const includeExtensionPage =
    typeof raw.includeExtensionPage === 'boolean'
      ? raw.includeExtensionPage
      : defaults.includeExtensionPage;

  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    centerpieceId,
    charmSetId,
    charmCount,
    charmText,
    sheetTitle,
    showCutLines,
    showPunchHoles,
    includeExtensionPage,
    paperSize,
    themeId,
  };
}

function toSafeFilename(rawTitle: string): string {
  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    centerpieceId,
    charmSetId,
    charmCount,
    charmText,
    sheetTitle,
    showCutLines,
    showPunchHoles,
    includeExtensionPage,
    paperSize,
    themeId,
  } = formState;

  const pageCount = includeExtensionPage ? 2 : 1;
  const maxLetterSlots = charmCount * pageCount;
  const activeLetterCount = extractCharmLetters(charmText, maxLetterSlots).length;

  const updateFormField = useCallback(
    <K extends keyof MobileCraftFormState>(
      field: K,
      value: MobileCraftFormState[K]
    ) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const handleApplyPreset = useCallback(
    (presetId: CenterpieceId) => {
      const preset = CRAFT_PRESETS.find((item) => item.id === presetId);
      if (!preset) {
        return;
      }
      setFormState((prev) => {
        const shouldSyncTitle =
          prev.sheetTitle.trim() === '' ||
          PRESET_DEFAULT_TITLES.has(prev.sheetTitle.trim());
        return {
          ...prev,
          centerpieceId: preset.centerpieceId,
          charmSetId: preset.charmSetId,
          sheetTitle: shouldSyncTitle ? preset.defaultTitle : prev.sheetTitle,
        };
      });
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(
    DEFAULT_HOST_CONTEXT
  );
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  // Keep ref array trimmed cleanly when pageCount toggles between 1 and 2 pages
  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (
        event.requestId &&
        active?.requestId &&
        event.requestId !== active.requestId
      ) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ??
            'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback(
    (pageIndex: number, el: SVGSVGElement | null) => {
      svgRefs.current[pageIndex] = el;
    },
    []
  );

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail:
        'Restored Winter Fox with 5 snowflakes, US Letter paper size, and Ink Saver Coloring theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null
      ? devTierOverride
      : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(sheetTitle);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (
          !isExportingRef.current ||
          activeExportRef.current?.requestId !== requestId
        ) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail:
              'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (
          !isExportingRef.current ||
          activeExportRef.current?.requestId !== requestId
        ) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import(
                './utils/devPdfExport'
              );
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (
                !isExportingRef.current ||
                activeExportRef.current?.requestId !== requestId
              ) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (
                !isExportingRef.current ||
                activeExportRef.current?.requestId !== requestId
              ) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail:
                  'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, {
            once: true,
          });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">
        Paper Size
      </span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2
          className="w-4 h-4 text-slate-200 shrink-0 animate-spin"
          aria-hidden="true"
        />
      ) : showProLock ? (
        <Lock
          className="w-4 h-4 text-slate-300 shrink-0"
          aria-hidden="true"
        />
      ) : (
        <Download
          className="w-4 h-4 text-slate-200 shrink-0"
          aria-hidden="true"
        />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Craft Theme & Pieces */}
      <section aria-labelledby="section-pieces" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-pieces" className="text-xs font-semibold text-slate-900">
            1. Craft Theme &amp; Pieces
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Quick Matching Presets */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-700">
            Quick Presets
          </span>
          <div
            role="group"
            aria-label="Quick matching craft presets"
            className="grid grid-cols-2 gap-1.5"
          >
            {CRAFT_PRESETS.map((preset) => {
              const isMatched =
                centerpieceId === preset.centerpieceId &&
                charmSetId === preset.charmSetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isMatched}
                  onClick={() => handleApplyPreset(preset.id)}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isMatched
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100/70'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mix & Match: Main Centerpiece */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              Main Centerpiece
            </span>
            <span className="text-[11px] text-slate-400">Mix &amp; match</span>
          </div>
          <div
            role="radiogroup"
            aria-label="Main centerpiece character"
            className="grid grid-cols-2 gap-1.5"
          >
            {CENTERPIECE_OPTIONS.map((option) => {
              const isSelected = centerpieceId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => updateFormField('centerpieceId', option.id)}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-xl border text-xs font-medium text-left transition-colors whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-50 text-slate-900 font-semibold shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mix & Match: Dangling Charms */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-700">
            Dangling Charms
          </span>
          <div
            role="radiogroup"
            aria-label="Dangling charm set"
            className="grid grid-cols-2 gap-1.5"
          >
            {CHARM_SET_OPTIONS.map((option) => {
              const isSelected = charmSetId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => updateFormField('charmSetId', option.id)}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-xl border text-xs font-medium text-left transition-colors whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-50 text-slate-900 font-semibold shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Layout & Personalization */}
      <section aria-labelledby="section-layout" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-layout" className="text-xs font-semibold text-slate-900">
            2. Layout &amp; Personalization
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            {pageCount === 1 ? '1 page' : '2 pages'}
          </span>
        </div>

        {/* Charm Count (syncs bottom centerpiece holes & dangling charms 1-to-1) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              Dangling Charms &amp; Bottom Holes
            </span>
            <span className="text-[11px] text-slate-400 font-tabular">
              {charmCount} strings
            </span>
          </div>
          <div
            role="group"
            aria-label="Number of dangling charms"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {([3, 4, 5] as CharmCount[]).map((count) => {
              const isSelected = charmCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFormField('charmCount', count)}
                  className={`min-h-[32px] px-2 py-1 rounded-lg text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {count} Charms
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Charm Letters / Name */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="charm-text"
              className="text-xs font-medium text-slate-700"
            >
              Charm Letters / Name (Optional)
            </label>
            <div className="flex items-center gap-2">
              {charmText.length > 0 ? (
                <button
                  type="button"
                  onClick={() => updateFormField('charmText', '')}
                  className="text-[11px] font-medium text-slate-400 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              ) : null}
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {activeLetterCount}/{maxLetterSlots}
              </span>
            </div>
          </div>
          <input
            id="charm-text"
            type="text"
            value={charmText}
            maxLength={14}
            onChange={(e) => updateFormField('charmText', e.target.value)}
            placeholder="e.g. EMMA or NOEL (blank = icons only)"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
          <p className="text-[11px] text-slate-500 leading-snug">
            Leave blank for pure motifs, or type a name to stamp one letter per
            charm{includeExtensionPage ? ' across Pages 1 & 2.' : '.'}
          </p>
        </div>

        {/* Optional Sheet Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sheet-title"
              className="text-xs font-medium text-slate-700"
            >
              Sheet Title (Optional)
            </label>
            <div className="flex items-center gap-2">
              {sheetTitle.length > 0 ? (
                <button
                  type="button"
                  onClick={() => updateFormField('sheetTitle', '')}
                  className="text-[11px] font-medium text-slate-400 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              ) : null}
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {sheetTitle.length}/60
              </span>
            </div>
          </div>
          <input
            id="sheet-title"
            type="text"
            value={sheetTitle}
            maxLength={60}
            onChange={(e) => updateFormField('sheetTitle', e.target.value)}
            placeholder="Blank for clean headerless sheet"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        {/* Craft Guide & Extension Toggles */}
        <div className="space-y-2 pt-0.5">
          <label className="flex items-center justify-between gap-3 min-h-[38px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer">
            <span className="text-xs font-medium text-slate-800">
              Dashed Cut Lines
            </span>
            <input
              type="checkbox"
              checked={showCutLines}
              onChange={(e) => updateFormField('showCutLines', e.target.checked)}
              className="h-4 w-4 rounded accent-slate-900 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 min-h-[38px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer">
            <span className="text-xs font-medium text-slate-800">
              Punch Hole Guides
            </span>
            <input
              type="checkbox"
              checked={showPunchHoles}
              onChange={(e) =>
                updateFormField('showPunchHoles', e.target.checked)
              }
              className="h-4 w-4 rounded accent-slate-900 cursor-pointer"
            />
          </label>

          <label className="flex items-start justify-between gap-3 min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors cursor-pointer">
            <span className="min-w-0">
              <span className="block text-xs font-medium text-slate-800">
                Add Tier 2 Extension Page
              </span>
              <span className="block text-[11px] text-slate-500 mt-0.5 leading-snug">
                Adds Page 2 with double-hole charms, spacer beads &amp; stringing
                guide
              </span>
            </span>
            <input
              type="checkbox"
              checked={includeExtensionPage}
              onChange={(e) =>
                updateFormField('includeExtensionPage', e.target.checked)
              }
              className="mt-0.5 h-4 w-4 rounded accent-slate-900 cursor-pointer shrink-0"
            />
          </label>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2
          id="print-guide-heading"
          className="text-sm font-semibold text-slate-900"
        >
          Print &amp; Assembly Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–110 lb (176–300 gsm) cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; so cut contours and hole spacing
          stay crisp on sturdy cardstock within 36 pt safe margins.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Cut &amp; Punch Cleanly
          </strong>
          Trim along the dashed outlines, then punch each circle with a
          1/8–1/4 in hole punch (add clear tape behind holes on thinner paper).
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. String with Yarn or Twine
          </strong>
          Tie yarn, ribbon, or baker&rsquo;s twine from each bottom hole to its
          matching charm below, and tie a loop through the top hole to hang.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Cut & String Mobile Maker"
      toolSubtitle="Customize characters, charms, names, cut guides & print themes"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <MobileCraftCanvas
          centerpieceId={centerpieceId}
          charmSetId={charmSetId}
          charmCount={charmCount}
          charmText={charmText}
          sheetTitle={sheetTitle}
          showCutLines={showCutLines}
          showPunchHoles={showPunchHoles}
          includeExtensionPage={includeExtensionPage}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
