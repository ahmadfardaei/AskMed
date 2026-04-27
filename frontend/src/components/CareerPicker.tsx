"use client";

import { X } from "lucide-react";
import { CAREER_STAGES, type CareerStage } from "@/lib/specialties";

interface Props {
  open: boolean;
  onClose: () => void;
  current: CareerStage;
  onSelect: (id: CareerStage) => void;
}

export default function CareerPicker({ open, onClose, current, onSelect }: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-xl dark:bg-slate-900 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Career stage
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {CAREER_STAGES.map((c) => {
            const active = c.id === current;
            return (
              <button
                key={c.id}
                onClick={() => {
                  onSelect(c.id);
                  onClose();
                }}
                className={`rounded-xl border p-3 text-sm font-medium transition ${
                  active
                    ? "border-brand-600 bg-brand-50 ring-2 ring-brand-500 dark:border-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
