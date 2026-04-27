interface Props {
  specialtyLabel: string;
  emoji: string;
  date: Date;
  count: number;
  overview: string;
  loading?: boolean;
  streakDays?: number;
}

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function BriefHero({
  specialtyLabel,
  emoji,
  date,
  count,
  overview,
  loading,
  streakDays,
}: Props) {
  const dateStr = `${WEEKDAY[date.getDay()]} ${date.getDate()} ${MONTH[date.getMonth()]}`;
  return (
    <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-600 p-5 text-white shadow-lg">
      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-white/80">
        <span>{dateStr} · {emoji} {specialtyLabel}</span>
        {streakDays && streakDays > 1 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5">
            🔥 {streakDays}-day streak
          </span>
        ) : null}
      </div>

      <h2 className="mt-2 text-xl font-semibold leading-tight">Today's Brief</h2>

      <div className="mt-3 min-h-[3.5rem] text-sm leading-relaxed text-white/95">
        {loading ? (
          <div className="space-y-2">
            <div className="h-3 w-11/12 animate-pulse rounded bg-white/20" />
            <div className="h-3 w-9/12 animate-pulse rounded bg-white/20" />
          </div>
        ) : overview ? (
          <p>{overview}</p>
        ) : (
          <p className="text-white/80">
            {count} new papers in your specialty. Read through, save what's useful, dismiss the rest.
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-white/85">
        <span>{count} papers · ~{Math.max(2, count)} min read</span>
        <span>↓ scroll to start</span>
      </div>
    </section>
  );
}
