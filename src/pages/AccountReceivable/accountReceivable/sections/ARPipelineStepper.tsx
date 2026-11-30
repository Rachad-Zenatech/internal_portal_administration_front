import { ArrowRight } from "lucide-react";
import type { AccountReceivableState } from "../hooks/useAccountReceivable";

type PipelineStage = AccountReceivableState["pipelineStages"][number];

function PipelineStepCard({
  stage,
  stepNumber,
  isSelected,
  onSelect,
}: {
  stage: PipelineStage;
  stepNumber: number;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const Icon = stage.icon;
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex-1 min-w-0 text-left rounded-lg border p-3 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
        isSelected ? stage.active : `${stage.card} shadow-2xs hover:-translate-y-0.5 hover:shadow-md`
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${stage.badgeBg}`}>
          Step {stepNumber}
        </span>
        <div className={`p-1.5 rounded-md ${stage.iconBg}`}>
          <Icon className={`h-3.5 w-3.5 ${stage.tint}`} />
        </div>
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
          {stage.label}
        </span>
        <span className="text-lg font-extrabold text-slate-950 dark:text-white leading-none tabular-nums">
          {stage.value}
        </span>
      </div>

      <p className="mt-1 text-[11px] font-medium text-slate-700 dark:text-zinc-200 truncate">
        {stage.hint}
      </p>

      <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px] font-medium text-slate-600/90 dark:text-zinc-400">
        <span className="truncate">{stage.sub}</span>
        {isSelected && (
          <span className={`font-bold shrink-0 ${stage.tint}`}>Active</span>
        )}
      </div>
    </button>
  );
}

export function ARPipelineStepper({ s }: { s: AccountReceivableState }) {
  const { pipelineStages, activeTab, setActiveTab, completedRecords, invoices } = s;
  const paidPct = invoices.length > 0 ? Math.min(100, Math.round((completedRecords.length / invoices.length) * 100)) : 0;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-100">
            A/R Workflow
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
            Follow steps 1 to 5 in order — click any step to view and work its records.
          </p>
        </div>

        <div className="flex items-center gap-2.5 text-[11px] text-slate-500 dark:text-zinc-400 shrink-0">
          <span className="font-medium whitespace-nowrap">
            Collected: <strong className="text-slate-800 dark:text-zinc-200">{completedRecords.length}/{invoices.length}</strong>
          </span>
          <div className="w-24 h-1.5 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${paidPct}%` }}
            />
          </div>
          <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">{paidPct}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-stretch gap-2">
        {pipelineStages.map((stage, idx) => (
          <div key={stage.tab} className="contents lg:flex lg:items-center lg:flex-1 lg:min-w-0 lg:gap-1.5">
            <PipelineStepCard
              stage={stage}
              stepNumber={idx + 1}
              isSelected={activeTab === stage.tab}
              onSelect={() => setActiveTab(stage.tab)}
            />
            {idx < pipelineStages.length - 1 && (
              <ArrowRight className="hidden lg:block w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
