"use client";

import { useState } from "react";
import { X, Search } from "lucide-react";
import { SPECIALTIES } from "@/lib/specialties";

interface Props {
  open: boolean;
  onClose: () => void;
  current: string;
  onSelect: (id: string) => void;
}

export default function SpecialtyPicker({ open, onClose, current, onSelect }: Props) {
  const [query, setQuery] = useState("");
  if (!open) return null;

  const filtered = SPECIALTIES.filter((s) =>
    s.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
      onClick={onClose}
    >
      <div
        className="flex h-[80vh] w-full max-w-lg flex-col rounded-t-2xl bg-white shadow-xl dark:bg-slate-900 sm:h-auto sm:max-h-[80vh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Choose specialty
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 dark:bg-slate-800">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search specialties"
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {filtered.map((s) => {
              const active = s.id === current;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    onSelect(s.id);
                    onClose();
                  }}
                  className={`flex items-center gap-2 rounded-xl border p-3 text-left text-sm transition ${
                    active
                      ? "border-brand-600 bg-brand-50 ring-2 ring-brand-500 dark:border-brand-700 dark:bg-brand-900/30"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                  }`}
                >
                  <span className="text-xl" aria-hidden>
                    {s.emoji}
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
          {filtered.length === 0 ? (
            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No specialties match "{query}"
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
