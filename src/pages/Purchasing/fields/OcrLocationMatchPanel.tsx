import { MapPin, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface OcrLocationCandidate {
  id?: number | null;
  name: string;
  score: number;
}

export interface OcrLocationAssistState {
  extractedLocation: string;
  matches: OcrLocationCandidate[];
}

export interface OcrLocationMatchPanelProps {
  assist?: OcrLocationAssistState | null;
  onSelectMatch?: (match: OcrLocationCandidate) => void;
  onDismiss?: () => void;
}

/** Dropdown panel shown under the Location field when OCR Bill-To location is not an exact match. */
export function OcrLocationMatchPanel({ assist, onSelectMatch, onDismiss }: OcrLocationMatchPanelProps) {
  if (!assist) return null;

  if (assist.matches.length === 0) {
    return (
      <div className="mt-1.5 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 px-3 py-2 flex items-start justify-between gap-2">
        <div className="min-w-0 text-[11px] text-amber-900 dark:text-amber-200">
          <span className="font-semibold">No exact location match</span> for &ldquo;{assist.extractedLocation}&rdquo;. Please select a Location above.
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-amber-500 hover:text-amber-700 dark:hover:text-amber-300 shrink-0 cursor-pointer"
          title="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="mt-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden">
      <div className="px-3 py-2 bg-emerald-50/80 dark:bg-emerald-950/50 border-b border-emerald-100 dark:border-emerald-900/60 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5 truncate">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="truncate">Closest locations for &ldquo;{assist.extractedLocation}&rdquo;</span>
        </span>
        <button
          type="button"
          onClick={onDismiss}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
          title="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800">
        {assist.matches.map((m) => (
          <button
            key={`${m.id ?? m.name}`}
            type="button"
            onClick={() => onSelectMatch?.(m)}
            className="w-full text-left px-3 py-2 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{m.name}</span>
            </div>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
              {Math.round(m.score * 100)}%
            </Badge>
          </button>
        ))}
      </div>
    </div>
  );
}
