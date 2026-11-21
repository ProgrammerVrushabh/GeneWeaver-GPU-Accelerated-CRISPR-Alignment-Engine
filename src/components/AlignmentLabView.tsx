import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Search,
  ShieldAlert,
  Info,
  RotateCcw,
  Sun,
  Moon,
  Radio,
} from 'lucide-react';
import { isFivePrimePam } from '../engine/crisprEngine';
import { GeneWeaverStrandMap } from './GeneWeaverStrandMap';
import type { AlignmentHit, ScanSummary, SeverityTier } from '../engine/types';

export interface LiveFeedStatusInfo {
  tick: number;
  presetLabel: string;
  totalBpStreamed: number;
  timestamp: string;
}

interface AlignmentLabViewProps {
  summary: ScanSummary | null;
  isScanning: boolean;
  scanProgress: { percent: number; currentChunk: number; totalChunks: number; stage: string };
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  liveFeedActive: boolean;
  onToggleLiveFeed: () => void;
  liveFeedInfo: LiveFeedStatusInfo | null;
}

const SEVERITY_FILTERS: Array<'All' | SeverityTier> = [
  'All',
  'On-Target',
  'Critical',
  'High',
  'Moderate',
  'Low',
];

type SortOption = 'risk' | 'mismatches' | 'position';

function SeverityIndicator({ severity }: { severity: SeverityTier }) {
  switch (severity) {
    case 'On-Target':
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>On-Target</span>
        </span>
      );
    case 'Critical':
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-red-600 dark:text-red-400 whitespace-nowrap">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Critical</span>
        </span>
      );
    case 'High':
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>High</span>
        </span>
      );
    case 'Moderate':
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Moderate</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
          <span aria-hidden="true">○</span>
          <span>Low</span>
        </span>
      );
  }
}

/**
 * Renders the visual 5'->3' DNA mismatch alignment with mutated bases highlighted in red.
 */
function DnaAlignmentVisual({
  sgRna,
  hit,
  pamPattern,
}: {
  sgRna: string;
  hit: AlignmentHit;
  pamPattern: ScanSummary['pamPattern'];
}) {
  const fivePrimePam = isFivePrimePam(pamPattern);
  const mismatchSet = new Set(hit.mismatchIndices);
  const seedStartIdx = fivePrimePam ? 0 : Math.max(0, sgRna.length - 8);
  const seedEndIdx = fivePrimePam ? Math.min(8, sgRna.length) : sgRna.length;

  return (
    <div className="font-mono text-xs leading-tight select-all overflow-x-auto">
      {/* Row 1: Guide sgRNA + PAM pattern */}
      <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 min-w-max">
        <span className="w-10 text-[10px] shrink-0">sgRNA</span>
        {fivePrimePam && (
          <span className="text-teal-700 dark:text-teal-400 tracking-widest mr-1">{pamPattern}</span>
        )}
        <div className="flex tracking-[0.06em]">
          {sgRna.split('').map((base, idx) => (
            <span
              key={idx}
              className={`inline-block w-[11px] text-center ${
                idx >= seedStartIdx && idx < seedEndIdx
                  ? 'border-b border-teal-600/40 dark:border-teal-500/40 text-slate-800 dark:text-slate-200'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {base}
            </span>
          ))}
        </div>
        {!fivePrimePam && (
          <span className="text-teal-700 dark:text-teal-400 tracking-widest ml-1">{pamPattern}</span>
        )}
      </div>

      {/* Row 2: Genomic Target with Red-Highlighted Mutations */}
      <div className="mt-0.5 flex items-center gap-1 min-w-max">
        <span className="w-10 text-[10px] text-slate-500 dark:text-slate-400 shrink-0">Target</span>
        {fivePrimePam && (
          <span className="rounded bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 px-1 text-teal-800 dark:text-teal-300 font-semibold mr-1">
            {hit.pamSequence}
          </span>
        )}
        <div className="flex tracking-[0.06em]">
          {hit.matchedSpacer.split('').map((base, idx) => {
            const isMismatch = mismatchSet.has(idx);
            return (
              <span
                key={idx}
                title={
                  isMismatch
                    ? `Mismatch at position ${idx + 1}: ${sgRna.charAt(idx)} → ${base}`
                    : `Match at position ${idx + 1}: ${base}`
                }
                className={`inline-block w-[11px] text-center ${
                  isMismatch
                    ? 'rounded-[2px] bg-red-600 text-white font-bold'
                    : 'text-slate-900 dark:text-slate-200'
                }`}
              >
                {base}
              </span>
            );
          })}
        </div>
        {!fivePrimePam && (
          <span className="rounded bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 px-1 text-teal-800 dark:text-teal-300 font-semibold ml-1">
            {hit.pamSequence}
          </span>
        )}
      </div>
    </div>
  );
}

export function AlignmentLabView({
  summary,
  isScanning,
  scanProgress,
  theme,
  onToggleTheme,
  liveFeedActive,
  onToggleLiveFeed,
  liveFeedInfo,
}: AlignmentLabViewProps) {
  const [severityFilter, setSeverityFilter] = useState<'All' | SeverityTier>('All');
  const [strandFilter, setStrandFilter] = useState<'Both' | '+' | '-'>('Both');
  const [sortBy, setSortBy] = useState<SortOption>('risk');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHitId, setSelectedHitId] = useState<string | null>(null);

  const filteredHits = useMemo(() => {
    if (!summary) return [];
    const q = searchQuery.trim().toLowerCase();
    const list = summary.hits.filter((h) => {
      if (severityFilter !== 'All' && h.severity !== severityFilter) return false;
      if (strandFilter !== 'Both' && h.strand !== strandFilter) return false;
      if (q) {
        const hay = `${h.contigId} ${h.startPos} ${h.matchedSpacer} ${h.mutationType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'position') return a.startPos - b.startPos;
      if (sortBy === 'mismatches') {
        if (a.mismatchCount !== b.mismatchCount) return a.mismatchCount - b.mismatchCount;
        return b.cfdRiskScore - a.cfdRiskScore;
      }
      if (b.cfdRiskScore !== a.cfdRiskScore) return b.cfdRiskScore - a.cfdRiskScore;
      return a.startPos - b.startPos;
    });
  }, [summary, severityFilter, strandFilter, sortBy, searchQuery]);

  const activeHit = useMemo(() => {
    if (!filteredHits.length) return null;
    return filteredHits.find((h) => h.id === selectedHitId) ?? filteredHits[0];
  }, [filteredHits, selectedHitId]);

  const handleExportCsv = () => {
    if (!summary) return;
    const header = [
      'Contig',
      'Start_Bp',
      'End_Bp',
      'Strand',
      'Matched_Spacer',
      'PAM',
      'Mismatches',
      'Seed_Mismatches',
      'Distal_Mismatches',
      'CFD_Risk_Score',
      'Severity',
      'Assigned_GPU',
    ].join(',');
    const rows = filteredHits.map((h) =>
      [
        h.contigId,
        h.startPos,
        h.endPos,
        h.strand,
        h.matchedSpacer,
        h.pamSequence,
        h.mismatchCount,
        h.seedMismatchCount,
        h.distalMismatchCount,
        h.cfdRiskScore,
        h.severity,
        `GPU${h.assignedGpu}`,
      ].join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `geneweaver_${summary.scanId.toLowerCase()}_alignments.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!summary) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center">
        <div className="max-w-md text-center space-y-2">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Ready to Align
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Select a FASTA genomic sequence and click Run Scan to execute the CRISPR off-target alignment kernel.
          </p>
        </div>
      </div>
    );
  }

  const criticalOrHigh = summary.hits.filter(
    (h) => h.severity === 'Critical' || h.severity === 'High'
  ).length;
  const onTargetCount = summary.hits.filter((h) => h.mismatchCount === 0).length;

  return (
    <div className="flex-1 min-w-0 p-4 sm:p-6 space-y-6">
      {/* Workspace Header + Theme Toggle + Export */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            CRISPR Off-Target Sequence Alignment
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono">
            <span>Scan {summary.scanId}</span>
            <span aria-hidden="true">·</span>
            <span>{summary.fileName}</span>
            <span aria-hidden="true">·</span>
            <span>
              {summary.topology === '2x-gpu-dask'
                ? '2x GPU Dask Balanced'
                : summary.topology === '1x-gpu'
                  ? '1x GPU CUDA'
                  : 'CPU Baseline'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Continuous Live Sequencer Feed Toggle */}
          <button
            type="button"
            onClick={onToggleLiveFeed}
            aria-pressed={liveFeedActive}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              liveFeedActive
                ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                : 'border-slate-300 dark:border-teal-800 bg-white dark:bg-[#0B1412] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-teal-950/60'
            }`}
          >
            <Radio
              className={`h-3.5 w-3.5 ${
                liveFeedActive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-teal-700 dark:text-teal-400'
              }`}
              aria-hidden="true"
            />
            <span>{liveFeedActive ? 'Stop Live Feed' : 'Start Live Feed'}</span>
          </button>

          {/* Lab Theme Toggle (In Workspace Toolbar, not Top Header) */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to Night Sequencer dark theme' : 'Switch to Clinical Lab light theme'}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 dark:border-teal-800 bg-white dark:bg-[#0B1412] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap hover:bg-slate-50 dark:hover:bg-teal-950/60"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                <span>Night Sequencer</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Clinical Lab</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredHits.length === 0}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-slate-300 dark:border-teal-800 bg-white dark:bg-[#0B1412] px-3.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap hover:bg-slate-50 dark:hover:bg-teal-950/60 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV ({filteredHits.length})</span>
          </button>
        </div>
      </div>

      {/* Chunking & Kernel Progress Strip */}
      <div
        aria-live="polite"
        className="rounded-lg border border-slate-200 dark:border-teal-950 bg-white dark:bg-[#0B1412] px-4 py-3 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-2.5 text-slate-700 dark:text-slate-300">
            {liveFeedActive ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                  <span
                    className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"
                    aria-hidden="true"
                  />
                  <span>Live Feed Active</span>
                </span>
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span>
                  {liveFeedInfo
                    ? `Tick #${liveFeedInfo.tick} · ${liveFeedInfo.presetLabel} · ${liveFeedInfo.totalBpStreamed.toLocaleString()} bp streamed`
                    : 'Connecting to SSE sequencer stream...'}
                </span>
              </>
            ) : isScanning ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-300">
                  <span
                    className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"
                    aria-hidden="true"
                  />
                  <span>Streaming Live</span>
                </span>
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span>{scanProgress.stage}</span>
              </>
            ) : (
              <span>
                {scanProgress.stage === 'Scan Aborted by Researcher (Partial Results Preserved)'
                  ? scanProgress.stage
                  : `Pipeline Complete — ${summary.totalChunks} overlapping chunks processed`}
              </span>
            )}
          </div>
          <span className="text-teal-700 dark:text-teal-300 font-semibold">
            {liveFeedActive
              ? `${summary.chunkTelemetry.length} live batches`
              : `${isScanning ? `${scanProgress.percent}%` : '100%'} (${
                  isScanning ? scanProgress.currentChunk : summary.totalChunks
                }/${isScanning ? scanProgress.totalChunks : summary.totalChunks} chunks)`}
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={liveFeedActive ? 100 : isScanning ? scanProgress.percent : 100}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        >
          <div
            className={`h-full transition-all duration-150 ${
              liveFeedActive
                ? 'bg-emerald-500 dark:bg-emerald-400'
                : 'bg-teal-600 dark:bg-teal-400'
            }`}
            style={{
              width: `${liveFeedActive ? 100 : isScanning ? scanProgress.percent : 100}%`,
            }}
          />
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 xl:grid-cols-4 border border-slate-200 dark:border-teal-950 rounded-lg bg-white dark:bg-[#0B1412] divide-y xl:divide-y-0 xl:divide-x divide-slate-200 dark:divide-teal-950">
        <div className="p-4 space-y-1 border-r xl:border-r-0 border-slate-200 dark:border-teal-950">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Genomic Span Scanned
          </div>
          <div className="flex items-baseline">
            <span className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.totalBpScanned.toLocaleString()}
            </span>
            <span className="ml-1.5 font-mono text-xs uppercase text-slate-500 dark:text-slate-400">
              bp
            </span>
          </div>
          <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {summary.effectiveThroughputMbpSec} Mbp/s throughput
          </div>
        </div>

        <div className="p-4 space-y-1">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Aligned Loci Detected
          </div>
          <div className="flex items-baseline">
            <span className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.hits.length}
            </span>
            <span className="ml-1.5 font-mono text-xs uppercase text-slate-500 dark:text-slate-400">
              loci
            </span>
          </div>
          <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {onTargetCount} on-target · {criticalOrHigh} high/critical
          </div>
        </div>

        <div className="p-4 space-y-1 border-r xl:border-r-0 border-slate-200 dark:border-teal-950">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            GPU Speedup vs CPU
          </div>
          <div className="flex items-baseline">
            <span className="font-mono text-2xl font-bold text-teal-700 dark:text-teal-300">
              {summary.speedupFactor}x
            </span>
            <span className="ml-1.5 font-mono text-xs uppercase text-slate-500 dark:text-slate-400">
              faster
            </span>
          </div>
          <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {summary.gpuKernelMs} ms vs {summary.cpuBaselineMs} ms CPU
          </div>
        </div>

        <div className="p-4 space-y-1">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Peak Device VRAM
          </div>
          <div className="flex items-baseline">
            <span className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
              {summary.topology === 'cpu-baseline'
                ? '0.0'
                : summary.vramBudget.peakVramPerGpuMb}
            </span>
            <span className="ml-1.5 font-mono text-xs uppercase text-slate-500 dark:text-slate-400">
              MB
            </span>
          </div>
          <div className="font-mono text-xs text-emerald-700 dark:text-emerald-400 font-medium">
            {summary.vramBudget.oomRisk} (0 OOM errors)
          </div>
        </div>
      </div>

      {/* Interactive GeneWeaver DNA Strand & Point-Mutation Visualizer */}
      {activeHit && (
        <GeneWeaverStrandMap
          sgRna={summary.sgRna}
          hit={activeHit}
          pamPattern={summary.pamPattern}
        />
      )}

      {/* Filter, Sort & Search Controls */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter alignments by severity"
          className="flex items-center gap-0.5 overflow-x-auto rounded-md border border-slate-200 dark:border-teal-950 bg-white dark:bg-[#0B1412] p-1 shrink-0"
        >
          {SEVERITY_FILTERS.map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`min-h-[34px] rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                severityFilter === sev
                  ? 'bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Strand Filter */}
          <div
            role="group"
            aria-label="Filter by DNA strand"
            className="flex items-center gap-1 rounded-md border border-slate-200 dark:border-teal-950 bg-white dark:bg-[#0B1412] p-1"
          >
            {(['Both', '+', '-'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStrandFilter(s)}
                className={`min-h-[32px] rounded px-2.5 py-1 font-mono text-xs whitespace-nowrap transition-colors ${
                  strandFilter === s
                    ? 'bg-teal-50 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {s === 'Both' ? 'Both Strands' : `${s} Strand`}
              </button>
            ))}
          </div>

          {/* Sort Selector */}
          <select
            aria-label="Sort alignments"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="min-h-[38px] rounded-md border border-slate-200 dark:border-teal-950 bg-white dark:bg-[#0B1412] px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200 focus:border-teal-600 focus:outline-none"
          >
            <option value="risk">Sort: Highest CFD Risk</option>
            <option value="mismatches">Sort: Fewest Mismatches</option>
            <option value="position">Sort: Genomic Position</option>
          </select>

          {/* Search Locus */}
          <div className="relative flex-1 sm:w-52">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search contig or genomic coordinate"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter contig or bp..."
              className="w-full min-h-[38px] rounded-md border border-slate-200 dark:border-teal-950 bg-white dark:bg-[#0B1412] pl-8 pr-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Main Results: Responsive Mobile Card List + Desktop Table */}
      {filteredHits.length === 0 ? (
        <div className="rounded-lg border border-slate-200 dark:border-teal-950 bg-white dark:bg-[#0B1412] p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-200">
            No matching alignments found
          </p>
          <p className="mx-auto max-w-md text-xs text-slate-600 dark:text-slate-400">
            {summary.hits.length === 0
              ? 'Zero genomic sites matched your sgRNA spacer within the selected PAM and mismatch tolerance.'
              : 'Your current severity, strand, or coordinate filters excluded all detected alignments.'}
          </p>
          {summary.hits.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSeverityFilter('All');
                setStrandFilter('Both');
                setSearchQuery('');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-300 dark:border-teal-800 bg-slate-50 dark:bg-teal-950/60 px-3.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-teal-900/60"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile Card Stack (Zero horizontal table cramping on <768px) */}
          <div className="space-y-3 md:hidden" aria-label="Detected alignments list">
            {filteredHits.map((hit) => {
              const isSelected = activeHit?.id === hit.id;
              return (
                <button
                  key={hit.id}
                  type="button"
                  onClick={() => setSelectedHitId(hit.id)}
                  className={`w-full text-left rounded-lg border p-3.5 space-y-2.5 transition-colors ${
                    isSelected
                      ? 'border-teal-600 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/50'
                      : 'border-slate-200 dark:border-teal-950 bg-white dark:bg-[#0B1412]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {hit.contigId}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {hit.startPos.toLocaleString()}–{hit.endPos.toLocaleString()} bp ({hit.strand})
                      </div>
                    </div>
                    <SeverityIndicator severity={hit.severity} />
                  </div>

                  <DnaAlignmentVisual
                    sgRna={summary.sgRna}
                    hit={hit}
                    pamPattern={summary.pamPattern}
                  />

                  <div className="flex items-center justify-between border-t border-slate-200 dark:border-teal-950/80 pt-2 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                    <span>
                      MM: <strong className="text-slate-900 dark:text-slate-200">{hit.mismatchCount}</strong> ({hit.seedMismatchCount} seed)
                    </span>
                    <span>
                      CFD: <strong className="text-slate-900 dark:text-slate-200">{hit.cfdRiskScore.toFixed(3)}</strong>
                    </span>
                    <span>
                      {summary.topology === 'cpu-baseline' ? 'CPU' : `GPU ${hit.assignedGpu}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop / Tablet Alignment Matrix Table */}
          <div className="hidden md:block overflow-x-auto rounded-lg border border-slate-200 dark:border-teal-950 bg-white dark:bg-[#0B1412]">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-teal-950 bg-slate-50 dark:bg-[#08100E] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-3">Locus &amp; Strand</th>
                  <th className="px-4 py-3">Sequence Alignment (Mutated Base Pairs in Red)</th>
                  <th className="px-4 py-3 text-right">MM (Seed)</th>
                  <th className="px-4 py-3 text-right">CFD Score</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3 text-right">Device</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-teal-950/80">
                {filteredHits.map((hit) => {
                  const isSelected = activeHit?.id === hit.id;
                  return (
                    <tr
                      key={hit.id}
                      onClick={() => setSelectedHitId(hit.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-teal-50/80 dark:bg-teal-950/50'
                          : 'hover:bg-slate-50 dark:hover:bg-teal-950/25'
                      }`}
                    >
                      <td className="px-4 py-3 align-middle">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedHitId(hit.id);
                          }}
                          className="text-left focus-visible:outline-2 focus-visible:outline-teal-600"
                        >
                          <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {hit.contigId}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {hit.startPos.toLocaleString()}–{hit.endPos.toLocaleString()} bp ({hit.strand})
                          </div>
                        </button>
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <DnaAlignmentVisual
                          sgRna={summary.sgRna}
                          hit={hit}
                          pamPattern={summary.pamPattern}
                        />
                      </td>
                      <td className="px-4 py-3 align-middle text-right font-mono text-xs text-slate-800 dark:text-slate-200">
                        {hit.mismatchCount} ({hit.seedMismatchCount})
                      </td>
                      <td className="px-4 py-3 align-middle text-right font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {hit.cfdRiskScore.toFixed(3)}
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <SeverityIndicator severity={hit.severity} />
                      </td>
                      <td className="px-4 py-3 align-middle text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                        {summary.topology === 'cpu-baseline'
                          ? 'CPU'
                          : `GPU ${hit.assignedGpu}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
