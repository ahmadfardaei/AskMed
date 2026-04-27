"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { SPECIALTIES } from "@/lib/specialties";

interface Props {
  open: boolean;
  onClose: () => void;
  specialtyId: string;
  days?: number;
  onApply: (next: { specialtyId: string; days?: number }) => void;
}

const DAY_OPTIONS = [
  { value: undefined, label: "Any time" },
  { value: 7, label: "Last 7 days" },
  { value: 30, label: "Last 30 days" },
  { value: 365, label: "Last year" },
];

export default function FilterSheet({
  open,
  onClose,
  specialtyId,
  days,
  onApply,
}: Props) {
  const router = useRouter();
  const [specId, setSpecId] = useState(specialtyId);
  const [d, setD] = useState<number | undefined>(days);
  const [topic, setTopic] = useState("");

  useEffect(() => {
    if (open) {
      setSpecId(specialtyId);
      setD(days);
      setTopic("");
    }
  }, [open, specialtyId, days]);

  if (!open) return null;

  function apply() {
    onApply({ specialtyId: specId, days: d });
    onClose();
  }

  function searchTopic() {
    const t = topic.trim();
    if (!t) return;
    const params = new URLSearchParams({ topic: t });
    if (d) params.set("days", String(d));
    onClose();
    router.push(`/results?${params.toString()}`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
      <div
        className="w-full max-w-lg rounded-t-2xl bg-white p-5 shadow-xl dark:bg-slate-900 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Filter
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <section className="mt-4">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Search any topic
          </label>
          <div className="mt-1 flex gap-2">
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchTopic()}
              placeholder="e.g. semaglutide cardiovascular"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              onClick={searchTopic}
              disabled={!topic.trim()}
              className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              Go →
            </button>
          </div>
        </section>

        <section className="mt-5">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Specialty
          </label>
          <select
            value={specId}
            onChange={(e) => setSpecId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {SPECIALTIES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.emoji} {s.label}
              </option>
            ))}
          </select>
        </section>

        <section className="mt-5">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Time range
          </label>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {DAY_OPTIONS.map((opt) => {
              const active = opt.value === d;
              return (
                <button
                  key={opt.label}
                  onClick={() => setD(opt.value)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                    active
                      ? "border-brand-500 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        <button
          onClick={apply}
          className="mt-6 w-full rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          Apply filters
        </button>
      </div>
    </div>
  );
}
