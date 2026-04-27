"use client";

import { useState } from "react";
import {
  Calendar,
  Zap,
  TrendingUp,
  Search as SearchIcon,
  Users,
  ClipboardList,
  BarChart3,
  ShieldCheck,
  Building2,
  ChevronDown,
  ChevronUp,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import type { DigestResult, Confidence } from "@/lib/api";

type TabId = "actionable" | "risk" | "diagnostic";

const TABS: {
  id: TabId;
  label: string;
  Icon: typeof Zap;
  field: "actionable_takeaway" | "risk_insight" | "diagnostic_clue";
  bg: string;
  bgDark: string;
  iconColor: string;
  pillActive: string;
}[] = [
  {
    id: "actionable",
    label: "Actionable Takeaway",
    Icon: Zap,
    field: "actionable_takeaway",
    bg: "bg-rose-50",
    bgDark: "dark:bg-rose-950/30",
    iconColor: "text-rose-600 dark:text-rose-400",
    pillActive: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300",
  },
  {
    id: "risk",
    label: "Risk Insight",
    Icon: TrendingUp,
    field: "risk_insight",
    bg: "bg-indigo-50",
    bgDark: "dark:bg-indigo-950/30",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    pillActive: "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300",
  },
  {
    id: "diagnostic",
    label: "Diagnostic Clue",
    Icon: SearchIcon,
    field: "diagnostic_clue",
    bg: "bg-slate-100",
    bgDark: "dark:bg-slate-800/60",
    iconColor: "text-slate-600 dark:text-slate-300",
    pillActive: "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200",
  },
];

const CONFIDENCE_META: Record<
  Confidence,
  { label: string; dotColor: string; dots: 1 | 2 | 3 }
> = {
  high: { label: "High", dotColor: "bg-emerald-500", dots: 3 },
  moderate: { label: "Moderate", dotColor: "bg-amber-500", dots: 2 },
  low: { label: "Low", dotColor: "bg-rose-500", dots: 1 },
};

function formatDate(d?: string) {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function ConfidenceDots({ level }: { level: Confidence }) {
  const meta = CONFIDENCE_META[level] || CONFIDENCE_META.low;
  return (
    <div className="mt-1 flex items-center gap-1">
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={`h-2 w-2 rounded-full ${
            i <= meta.dots ? meta.dotColor : "bg-slate-200 dark:bg-slate-700"
          }`}
        />
      ))}
    </div>
  );
}

const DISCIPLINE_BADGE: Record<string, string> = {
  Cardiology: "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
  Nephrology: "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
  Endocrinology: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  Oncology: "bg-pink-50 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300",
  Neurology: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300",
};
function disciplineBadgeClass(d: string) {
  return (
    DISCIPLINE_BADGE[d] ||
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
  );
}

interface Props {
  item: DigestResult;
  saved?: boolean;
  onSave?: () => void;
}

export default function ArticleCard({ item, saved, onSave }: Props) {
  const { summary, citation, journalTitle, firstPublicationDate, source_url } = item;
  const [activeTab, setActiveTab] = useState<TabId>("actionable");
  const [expanded, setExpanded] = useState(false);

  const tab = TABS.find((t) => t.id === activeTab)!;
  const statement = summary[tab.field] || "Not specified";
  const StatementIcon = tab.Icon;
  const confMeta = CONFIDENCE_META[summary.confidence] || CONFIDENCE_META.low;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* HEADER ROW */}
      <header className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
          <Calendar className="h-3.5 w-3.5" />
          {formatDate(firstPublicationDate)}
        </span>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${disciplineBadgeClass(
            summary.discipline
          )}`}
        >
          {summary.discipline}
        </span>
      </header>

      {/* TITLE */}
      <h3 className="mt-3 text-[17px] font-bold leading-snug text-slate-900 dark:text-slate-100">
        {summary.clinical_takeaway || item.title}
      </h3>

      {/* SOURCE */}
      {citation || journalTitle ? (
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {citation || journalTitle}
        </p>
      ) : null}

      {/* TYPE TABS */}
      <div className="mt-4 grid grid-cols-3 gap-1.5">
        {TABS.map((t) => {
          const active = t.id === activeTab;
          const Icon = t.Icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                active
                  ? `${t.pillActive} ring-1 ring-inset`
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* DYNAMIC STATEMENT BOX */}
      <div className={`mt-3 rounded-xl ${tab.bg} ${tab.bgDark} p-4`}>
        <div className="flex items-start gap-3">
          <StatementIcon
            className={`mt-0.5 h-5 w-5 shrink-0 ${tab.iconColor}`}
          />
          <p className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">
            {statement}
          </p>
        </div>

        {/* EVIDENCE ROW */}
        <div className="mt-4 grid grid-cols-4 gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-700/60">
          <EvidenceItem
            Icon={Users}
            label="Population"
            value={summary.population}
          />
          <EvidenceItem
            Icon={ClipboardList}
            label="Study Type"
            value={summary.study_type}
          />
          <EvidenceItem
            Icon={BarChart3}
            label="Sample Size"
            value={summary.sample_size}
          />
          <EvidenceItem
            Icon={ShieldCheck}
            label="Evidence"
            value={confMeta.label}
            dotColor={confMeta.dotColor}
          />
        </div>
      </div>

      {/* DISCIPLINE + CONFIDENCE */}
      <div className="mt-3 grid grid-cols-2 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col items-center gap-1 border-r border-slate-200 px-3 py-4 dark:border-slate-800">
          <Building2 className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Discipline</p>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {summary.discipline}
          </p>
        </div>
        <div className="flex flex-col items-center gap-1 px-3 py-4">
          <ShieldCheck className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Confidence</p>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {confMeta.label}
          </p>
          <ConfidenceDots level={summary.confidence} />
        </div>
      </div>

      {/* EXPANDED VIEW */}
      {expanded ? (
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Clinical relevance
          </p>
          <p className="mt-1">{summary.clinical_relevance}</p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Original title
          </p>
          <p className="mt-1 italic">{item.title}</p>
          {source_url ? (
            <a
              href={source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-brand-700"
            >
              Read full article →
            </a>
          ) : null}
        </div>
      ) : null}

      {/* ACTION ROW */}
      <footer className="mt-3 flex items-center justify-between text-sm">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 font-medium text-brand-700 hover:text-brand-800 dark:text-brand-500 dark:hover:text-brand-400"
        >
          View details
          {expanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
        {onSave ? (
          <button
            onClick={onSave}
            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition ${
              saved
                ? "text-amber-600 dark:text-amber-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            }`}
          >
            {saved ? (
              <BookmarkCheck className="h-4 w-4" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
            {saved ? "Saved" : "Save"}
          </button>
        ) : null}
      </footer>
    </article>
  );
}

function EvidenceItem({
  Icon,
  label,
  value,
  dotColor,
}: {
  Icon: typeof Users;
  label: string;
  value: string;
  dotColor?: string;
}) {
  return (
    <div className="flex items-start gap-1.5">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
          {value}
          {dotColor ? (
            <span
              className={`ml-1 inline-block h-1.5 w-1.5 rounded-full align-middle ${dotColor}`}
            />
          ) : null}
        </p>
      </div>
    </div>
  );
}
