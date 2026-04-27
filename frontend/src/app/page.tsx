"use client";

import { useEffect, useState } from "react";
import { fetchDigest, type DigestResult } from "@/lib/api";
import {
  getOrCreateProfile,
  saveProfile,
  tickStreak,
  savePaper,
  unsavePaper,
  isSaved,
  paperKey,
  type Profile,
} from "@/lib/profile";
import { findSpecialty } from "@/lib/specialties";
import ArticleCard from "@/components/ArticleCard";
import SkeletonCard from "@/components/SkeletonCard";
import DiscoverHeader from "@/components/DiscoverHeader";
import FilterSheet from "@/components/FilterSheet";

export default function HomePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [results, setResults] = useState<DigestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [days, setDays] = useState<number | undefined>(30);
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    setHydrated(true);
    setProfile(tickStreak(getOrCreateProfile()));
  }, []);

  useEffect(() => {
    if (!profile) return;
    const specialty = findSpecialty(profile.specialtyId);
    if (!specialty) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchDigest({
      topic: specialty.query,
      days,
      maxCalls: 10,
      specialty: specialty.label,
    })
      .then((d) => !cancelled && setResults(d.results))
      .catch((e) => !cancelled && setError(e.message || "Something went wrong"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [profile?.specialtyId, days]);

  if (!hydrated || !profile) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-6 pb-24">
        <div className="h-12 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </main>
    );
  }

  const specialty = findSpecialty(profile.specialtyId);

  function update(fn: (p: Profile) => Profile) {
    setProfile((prev) => (prev ? fn(prev) : prev));
  }

  function applyFilters(next: { specialtyId: string; days?: number }) {
    setDays(next.days);
    if (next.specialtyId !== profile?.specialtyId) {
      update((p) => {
        const updated = { ...p, specialtyId: next.specialtyId };
        saveProfile(updated);
        return updated;
      });
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 pb-24">
      <DiscoverHeader
        onOpenFilter={() => setFilterOpen(true)}
        specialtyLabel={specialty?.label}
        emoji={specialty?.emoji}
      />

      {error ? (
        <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="mt-5 space-y-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : results.map((item) => (
              <ArticleCard
                key={paperKey(item)}
                item={item}
                saved={isSaved(profile, item)}
                onSave={() =>
                  update((p) =>
                    isSaved(p, item) ? unsavePaper(p, item) : savePaper(p, item)
                  )
                }
              />
            ))}

        {!loading && results.length === 0 && !error ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            No recent open-access papers found. Try a different filter.
          </p>
        ) : null}
      </div>

      <FilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        specialtyId={profile.specialtyId}
        days={days}
        onApply={applyFilters}
      />
    </main>
  );
}
