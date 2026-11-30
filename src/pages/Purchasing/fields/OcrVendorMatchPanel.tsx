import { Building2, Plus, Sparkles, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface OcrVendorCandidate {
  id: number | null;
  display_name: string;
  full_name?: string | null;
  email?: string | null;
  phone_numbers?: string | null;
  bill_address?: string | null;
  payment_terms?: string | null;
  banking_details?: Record<string, any> | null;
  score: number;
  source?: string;
}

export interface OcrVendorAssistState {
  mode: "similar_matches" | "not_found";
  extractedVendorName: string;
  extractedEmail?: string | null;
  extractedPhone?: string | null;
  extractedAddress?: string | null;
  extractedTerms?: string | null;
  matches: OcrVendorCandidate[];
}

export interface OcrVendorMatchPanelProps {
  assist?: OcrVendorAssistState | null;
  onSelectMatch?: (match: OcrVendorCandidate) => void;
  onCreateNewVendor?: () => void;
  onDismiss?: () => void;
}

export function OcrVendorMatchPanel({ assist, onSelectMatch, onCreateNewVendor, onDismiss }: OcrVendorMatchPanelProps) {
  if (!assist) return null;

  if (assist.mode === "similar_matches" && assist.matches.length > 0) {
    return (
      <div className="mt-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden">
        <div className="px-3 py-2 bg-indigo-50/80 dark:bg-indigo-950/50 border-b border-indigo-100 dark:border-indigo-900/60 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5 truncate">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="truncate">Similar vendors for &ldquo;{assist.extractedVendorName}&rdquo;</span>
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
              key={`${m.id ?? m.display_name}`}
              type="button"
              onClick={() => onSelectMatch?.(m)}
              className="w-full text-left px-3 py-2 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5 truncate">
                  <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{m.display_name}</span>
                </div>
                {(m.email || m.bill_address) && (
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                    {[m.email, m.bill_address].filter(Boolean).join(" · ")}
                  </div>
                )}
              </div>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                {Math.round(m.score * 100)}%
              </Badge>
            </button>
          ))}
        </div>

        <div className="px-3 py-2 bg-slate-50/80 dark:bg-zinc-900/80 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
          <span className="text-[10px] text-slate-500 dark:text-zinc-400">Not any of these?</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCreateNewVendor}
            className="h-6 px-2 text-[11px] gap-1 cursor-pointer border-indigo-200 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300"
          >
            <Plus className="w-3 h-3" />
            Create as New Vendor
          </Button>
        </div>
      </div>
    );
  }

  const previewMeta = [assist.extractedAddress, assist.extractedPhone, assist.extractedEmail, assist.extractedTerms]
    .filter(Boolean)
    .join(" • ");

  return (
    <div className="mt-1.5 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <UserPlus className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-amber-950 dark:text-amber-200">
              &ldquo;{assist.extractedVendorName}&rdquo; is not in your vendor list
            </div>
            <p className="text-[11px] text-amber-800/90 dark:text-amber-300/90 mt-0.5">
              Would you like to create this as a new vendor with the extracted invoice details pre-filled?
            </p>
            {previewMeta && (
              <p className="text-[10px] text-slate-600 dark:text-zinc-400 mt-1 truncate" title={previewMeta}>
                Pre-fill: {previewMeta}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-amber-700/60 hover:text-amber-900 dark:text-amber-400 cursor-pointer shrink-0"
          title="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          onClick={onCreateNewVendor}
          className="h-7 px-2.5 text-[11px] gap-1 bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          Create New Vendor
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onDismiss}
          className="h-7 px-2 text-[11px] text-slate-600 dark:text-zinc-300 cursor-pointer"
        >
          Keep One-Time
        </Button>
      </div>
    </div>
  );
}
