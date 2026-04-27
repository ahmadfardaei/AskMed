"use client";

import { useEffect, useState } from "react";
import {
  getOrCreateProfile,
  unsavePaper,
  paperKey,
  type Profile,
} from "@/lib/profile";
import ArticleCard from "@/components/ArticleCard";

export default function SavedPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    setProfile(getOrCreateProfile());
  }, []);

  if (!hydrated || !profile) return null;

  function update(fn: (p: Profile) => Profile) {
    setProfile((prev) => (prev ? fn(prev) : prev));
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 pb-24">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Saved
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {profile.savedPapers.length} paper{profile.savedPapers.length === 1 ? "" : "s"} bookmarked
        </p>
      </header>

      <div className="mt-5 space-y-4">
        {profile.savedPapers.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Nothing saved yet. Tap the bookmark on any paper to save it here.
          </p>
        ) : (
          profile.savedPapers.map((item) => (
            <ArticleCard
              key={paperKey(item)}
              item={item}
              saved
              onSave={() => update((p) => unsavePaper(p, item))}
            />
          ))
        )}
      </div>
    </main>
  );
}
