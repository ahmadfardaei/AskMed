"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { fetchDigest, type DigestResult } from "@/lib/api";
import {
  loadProfile,
  savePaper,
  unsavePaper,
  isSaved,
  paperKey,
  type Profile,
} from "@/lib/profile";
import ArticleCard from "@/components/ArticleCard";
import SkeletonCard from "@/components/SkeletonCard";

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-3xl px-4 py-6 pb-24">
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </main>
      }
    >
      <ResultsInner />
    </Suspense>
  );
}

function ResultsInner() {
  const router = useRouter();
  const params = useSearchParams();
  const topic = params.get("topic") || "";
  const days = params.get("days") ? Number(params.get("days")) : undefined;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [results, setResults] = useState<DigestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  useEffect(() => {
    if (!topic) {
      router.replace("/");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchDigest({ topic, days, maxCalls: 10 })
      .then((d) => !cancelled && setResults(d.results))
      .catch((e) => !cancelled && setError(e.message || "Something went wrong"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [topic, days, router]);

  function update(fn: (p: Profile) => Profile) {
    setProfile((prev) => (prev ? fn(prev) : prev));
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 pb-24">
      <button
        onClick={() => router.push("/")}
        className="inline-flex items-center gap-1 text-sm text-brand-700 hover:underline dark:text-brand-400"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Discover
      </button>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        {topic}
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Search results{days ? ` · last ${days} days` : ""}
      </p>

      {error ? (
        <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="mt-5 space-y-4">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
        ) : results.length === 0 && !error ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            No open-access articles found for this topic.
          </p>
        ) : (
          results.map((item) => (
            <ArticleCard
              key={paperKey(item)}
              item={item}
              saved={profile ? isSaved(profile, item) : false}
              onSave={
                profile
                  ? () =>
                      update((p) =>
                        isSaved(p, item) ? unsavePaper(p, item) : savePaper(p, item)
                      )
                  : undefined
              }
            />
          ))
        )}
      </div>
    </main>
  );
}
