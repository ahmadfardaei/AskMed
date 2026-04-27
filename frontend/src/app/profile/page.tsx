"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Stethoscope,
  Briefcase,
  User as UserIcon,
  ChevronRight,
  Flame,
  BookOpen,
  Bookmark,
  Stamp,
  LogOut,
  Pencil,
  Check,
} from "lucide-react";
import {
  getOrCreateProfile,
  saveProfile,
  clearProfile,
  type Profile,
} from "@/lib/profile";
import {
  CAREER_STAGES,
  findSpecialty,
  type CareerStage,
} from "@/lib/specialties";
import Logo from "@/components/Logo";
import SpecialtyPicker from "@/components/SpecialtyPicker";
import CareerPicker from "@/components/CareerPicker";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [specialtyOpen, setSpecialtyOpen] = useState(false);
  const [careerOpen, setCareerOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");

  useEffect(() => {
    setHydrated(true);
    setProfile(getOrCreateProfile());
  }, []);

  if (!hydrated || !profile) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-6 pb-24">
        <div className="h-40 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </main>
    );
  }

  const specialty = findSpecialty(profile.specialtyId);
  const careerLabel = CAREER_STAGES.find((c) => c.id === profile.careerStage)?.label;

  function patch(partial: Partial<Profile>) {
    setProfile((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...partial };
      saveProfile(next);
      return next;
    });
  }

  function reset() {
    if (
      !confirm(
        "Reset profile? This clears your specialty, streak, and saved papers."
      )
    )
      return;
    clearProfile();
    router.replace("/");
  }

  function startNameEdit() {
    setNameDraft(profile?.displayName || "");
    setEditingName(true);
  }
  function commitName() {
    patch({ displayName: nameDraft.trim() || undefined });
    setEditingName(false);
  }

  const initials = (profile.displayName || "")
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 pb-24">
      <div className="flex items-center justify-between">
        <Logo size={28} withText />
        <button
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
        >
          <LogOut className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {/* Hero */}
      <section className="mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-600 p-5 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/15 text-xl font-semibold ring-2 ring-white/30 backdrop-blur">
            {initials || <UserIcon className="h-7 w-7" />}
          </div>
          <div className="min-w-0 flex-1">
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && commitName()}
                  placeholder="Your name"
                  autoFocus
                  className="min-w-0 flex-1 rounded-md bg-white/15 px-2 py-1 text-base font-semibold text-white placeholder:text-white/60 ring-1 ring-white/30 outline-none"
                />
                <button
                  onClick={commitName}
                  className="rounded-md bg-white/20 p-1.5 hover:bg-white/30"
                >
                  <Check className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={startNameEdit}
                className="group flex items-center gap-1.5 truncate text-left text-xl font-bold leading-tight hover:opacity-90"
              >
                {profile.displayName || "Add your name"}
                <Pencil className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-70" />
              </button>
            )}
            <p className="mt-1 truncate text-sm text-white/85">
              {specialty?.emoji} {specialty?.label}
              {careerLabel ? <> · {careerLabel}</> : null}
            </p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-4 gap-2">
          <Stat icon={<Flame className="h-4 w-4" />} label="Streak" value={`${profile.streakDays}d`} />
          <Stat icon={<BookOpen className="h-4 w-4" />} label="Read" value={profile.papersRead.length} />
          <Stat icon={<Bookmark className="h-4 w-4" />} label="Saved" value={profile.savedPapers.length} />
          <Stat icon={<Stamp className="h-4 w-4" />} label="Applied" value={profile.appliedInClinicIds.length} />
        </dl>
      </section>

      {/* Settings list */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <SettingsRow
          icon={<Stethoscope className="h-5 w-5" />}
          iconBg="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
          label="Specialty"
          value={specialty ? `${specialty.emoji} ${specialty.label}` : "Not set"}
          onClick={() => setSpecialtyOpen(true)}
        />
        <Divider />
        <SettingsRow
          icon={<Briefcase className="h-5 w-5" />}
          iconBg="bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400"
          label="Career stage"
          value={careerLabel || "Not set"}
          onClick={() => setCareerOpen(true)}
        />
        <Divider />
        <SettingsRow
          icon={<UserIcon className="h-5 w-5" />}
          iconBg="bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400"
          label="Display name"
          value={profile.displayName || "Add"}
          onClick={startNameEdit}
        />
      </section>

      {/* Activity */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Activity
        </h2>
        <ul className="mt-2 space-y-1.5 text-slate-700 dark:text-slate-300">
          <li className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Joined</span>
            <span>{profile.createdAt}</span>
          </li>
          <li className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Last visit</span>
            <span>{profile.lastVisitDate}</span>
          </li>
          <li className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">Applied in clinic</span>
            <span>{profile.appliedInClinicIds.length}</span>
          </li>
        </ul>
      </section>

      <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-600">
        Ask Med · MVP build
      </p>

      {/* Pickers */}
      <SpecialtyPicker
        open={specialtyOpen}
        onClose={() => setSpecialtyOpen(false)}
        current={profile.specialtyId}
        onSelect={(id) => patch({ specialtyId: id })}
      />
      <CareerPicker
        open={careerOpen}
        onClose={() => setCareerOpen(false)}
        current={profile.careerStage}
        onSelect={(id: CareerStage) => patch({ careerStage: id })}
      />
    </main>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-xl bg-white/15 p-2 backdrop-blur">
      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-white/80">
        {icon}
        {label}
      </div>
      <div className="mt-0.5 text-lg font-bold leading-none">{value}</div>
    </div>
  );
}

function SettingsRow({
  icon,
  iconBg,
  label,
  value,
  onClick,
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
        {icon}
      </span>
      <span className="flex-1 text-sm font-medium text-slate-900 dark:text-slate-100">
        {label}
      </span>
      <span className="max-w-[60%] truncate text-sm text-slate-500 dark:text-slate-400">
        {value}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
    </button>
  );
}

function Divider() {
  return <div className="h-px w-full bg-slate-100 dark:bg-slate-800" />;
}
