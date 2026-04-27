interface Props {
  papersToday: number;
  streakDays: number;
  papersReadTotal: number;
}

export default function CaughtUp({ papersToday, streakDays, papersReadTotal }: Props) {
  return (
    <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900 dark:bg-emerald-950/40">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-3xl dark:bg-emerald-900">
        ✓
      </div>
      <h3 className="mt-3 text-lg font-semibold text-emerald-900 dark:text-emerald-100">
        You're caught up.
      </h3>
      <p className="mt-1 text-sm text-emerald-800/90 dark:text-emerald-200/80">
        {papersToday} papers cleared today. Next brief tomorrow morning.
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <div className="rounded-lg bg-white/60 p-2 dark:bg-emerald-950/60">
          <dt className="text-[11px] uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            Streak
          </dt>
          <dd className="text-lg font-semibold text-emerald-900 dark:text-emerald-100">
            🔥 {streakDays}d
          </dd>
        </div>
        <div className="rounded-lg bg-white/60 p-2 dark:bg-emerald-950/60">
          <dt className="text-[11px] uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            Today
          </dt>
          <dd className="text-lg font-semibold text-emerald-900 dark:text-emerald-100">
            {papersToday}
          </dd>
        </div>
        <div className="rounded-lg bg-white/60 p-2 dark:bg-emerald-950/60">
          <dt className="text-[11px] uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            All time
          </dt>
          <dd className="text-lg font-semibold text-emerald-900 dark:text-emerald-100">
            {papersReadTotal}
          </dd>
        </div>
      </dl>
    </section>
  );
}
