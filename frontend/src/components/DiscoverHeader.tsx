"use client";

import { SlidersHorizontal } from "lucide-react";
import Logo from "./Logo";

interface Props {
  onOpenFilter: () => void;
  specialtyLabel?: string;
  emoji?: string;
}

export default function DiscoverHeader({ onOpenFilter, specialtyLabel, emoji }: Props) {
  return (
    <>
      <div className="flex items-center justify-between">
        <Logo size={28} withText />
        <button
          onClick={onOpenFilter}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          aria-label="Open filters"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      <header className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Discover
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Evidence, summarized for clinical practice
          {specialtyLabel ? (
            <>
              {" "}· <span className="font-medium text-slate-700 dark:text-slate-300">{emoji} {specialtyLabel}</span>
            </>
          ) : null}
        </p>
      </header>
    </>
  );
}
