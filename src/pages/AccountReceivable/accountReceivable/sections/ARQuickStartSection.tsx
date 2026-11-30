import { ArrowRight, Building2, FileText, Receipt, Sparkles } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Badge } from "../../../../components/ui/badge";
import type { AccountReceivableState } from "../hooks/useAccountReceivable";

interface QuickStartOption {
  id: string;
  tag: string;
  tagClass: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaClass: string;
  icon: typeof FileText;
  iconWrap: string;
  iconClass: string;
  onClick: () => void;
}

function QuickStartCard({ option }: { option: QuickStartOption }) {
  const Icon = option.icon;
  return (
    <div className="flex flex-col justify-between p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-slate-300 dark:hover:border-slate-700 transition-colors gap-3.5">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${option.iconWrap}`}>
            <Icon className={`w-4 h-4 ${option.iconClass}`} />
          </div>
          <Badge variant="secondary" className={`text-[10px] font-semibold border-none ${option.tagClass}`}>
            {option.tag}
          </Badge>
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white">{option.title}</h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {option.description}
          </p>
        </div>
      </div>

      <Button
        size="sm"
        onClick={option.onClick}
        className={`w-full justify-between h-8 text-xs rounded-lg cursor-pointer ${option.ctaClass}`}
      >
        <span>{option.ctaLabel}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
}

export function ARQuickStartSection({ s }: { s: AccountReceivableState }) {
  const { navigate, setActiveTab, allHubspotCompaniesTotal } = s;

  const options: QuickStartOption[] = [
    {
      id: "quote",
      tag: "Recommended · Step 1",
      tagClass: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
      title: "Start with a Quote",
      description:
        "Create a proposal quote and send a signing link to your customer. Once signed, convert it into an invoice in one click.",
      ctaLabel: "Create New Quote",
      ctaClass: "bg-amber-600 hover:bg-amber-700 text-white shadow-xs",
      icon: FileText,
      iconWrap: "bg-amber-100 dark:bg-amber-900/40",
      iconClass: "text-amber-700 dark:text-amber-400",
      onClick: () => navigate("/account-receivable/generate-quote"),
    },
    {
      id: "invoice",
      tag: "Direct · Step 3",
      tagClass: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300",
      title: "Create a Direct Invoice",
      description:
        "Already have customer approval or billing an existing subscription? Skip the quote and generate an invoice immediately.",
      ctaLabel: "Create Direct Invoice",
      ctaClass: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs",
      icon: Receipt,
      iconWrap: "bg-indigo-100 dark:bg-indigo-900/40",
      iconClass: "text-indigo-700 dark:text-indigo-400",
      onClick: () => navigate("/account-receivable/generate"),
    },
    {
      id: "companies",
      tag: "Directory",
      tagClass: "bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
      title: "Browse A/R Companies",
      description:
        "Review synced customer records, billing contacts, and saved invoice templates before starting a new quote or invoice.",
      ctaLabel: `View Companies (${allHubspotCompaniesTotal})`,
      ctaClass:
        "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-2xs",
      icon: Building2,
      iconWrap: "bg-orange-100 dark:bg-orange-900/40",
      iconClass: "text-orange-600 dark:text-orange-400",
      onClick: () => setActiveTab("hubspot_companies"),
    },
  ];

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>How to Get Started</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Choose how you want to start a new receivable or jump into your customer directory.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {options.map((opt) => (
          <QuickStartCard key={opt.id} option={opt} />
        ))}
      </div>
    </div>
  );
}
