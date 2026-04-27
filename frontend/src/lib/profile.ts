"use client";

import type { CareerStage } from "./specialties";
import type { DigestResult } from "./api";

const KEY = "medigest.profile.v2";

export interface SavedPaper extends DigestResult {
  savedAt: string;
}

export interface Profile {
  specialtyId: string;
  careerStage: CareerStage;
  subspecialties: string[];
  displayName?: string;
  createdAt: string;
  // streak
  streakDays: number;
  lastVisitDate: string; // ISO date (yyyy-mm-dd)
  // engagement
  papersRead: string[];
  savedPapers: SavedPaper[];
  dismissedIds: string[];
  appliedInClinicIds: string[];
}

const EMPTY_PROFILE: Omit<Profile, "specialtyId" | "careerStage" | "createdAt"> = {
  subspecialties: [],
  streakDays: 0,
  lastVisitDate: "",
  papersRead: [],
  savedPapers: [],
  dismissedIds: [],
  appliedInClinicIds: [],
};

function isBrowser() {
  return typeof window !== "undefined";
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  if (!a || !b) return Infinity;
  const da = new Date(a).getTime();
  const db = new Date(b).getTime();
  if (Number.isNaN(da) || Number.isNaN(db)) return Infinity;
  return Math.round((db - da) / 86_400_000);
}

export function loadProfile(): Profile | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Profile;
  } catch {
    return null;
  }
}

export function saveProfile(p: Profile) {
  if (!isBrowser()) return;
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function createProfile(input: {
  specialtyId: string;
  careerStage: CareerStage;
  displayName?: string;
}): Profile {
  const today = todayISO();
  const p: Profile = {
    ...EMPTY_PROFILE,
    specialtyId: input.specialtyId,
    careerStage: input.careerStage,
    displayName: input.displayName,
    createdAt: today,
    streakDays: 1,
    lastVisitDate: today,
  };
  saveProfile(p);
  return p;
}

/** Returns the existing profile, or silently creates a sensible default. */
export function getOrCreateProfile(): Profile {
  const existing = loadProfile();
  if (existing) return existing;
  return createProfile({ specialtyId: "internal_medicine", careerStage: "other" });
}

export function clearProfile() {
  if (!isBrowser()) return;
  localStorage.removeItem(KEY);
}

/** Call once on app load. Updates streak and persists. Returns updated profile. */
export function tickStreak(p: Profile): Profile {
  const today = todayISO();
  if (p.lastVisitDate === today) return p;

  const gap = daysBetween(p.lastVisitDate, today);
  let streakDays = p.streakDays;
  if (gap === 1) streakDays += 1;
  else if (gap > 1) streakDays = 1;
  else if (!p.lastVisitDate) streakDays = 1;

  const updated = { ...p, lastVisitDate: today, streakDays };
  saveProfile(updated);
  return updated;
}

export function savePaper(p: Profile, paper: DigestResult): Profile {
  const id = paperKey(paper);
  if (p.savedPapers.some((s) => paperKey(s) === id)) return p;
  const updated = {
    ...p,
    savedPapers: [{ ...paper, savedAt: new Date().toISOString() }, ...p.savedPapers],
  };
  saveProfile(updated);
  return updated;
}

export function unsavePaper(p: Profile, paper: DigestResult): Profile {
  const id = paperKey(paper);
  const updated = { ...p, savedPapers: p.savedPapers.filter((s) => paperKey(s) !== id) };
  saveProfile(updated);
  return updated;
}

export function dismissPaper(p: Profile, paper: DigestResult): Profile {
  const id = paperKey(paper);
  if (p.dismissedIds.includes(id)) return p;
  const updated = { ...p, dismissedIds: [id, ...p.dismissedIds].slice(0, 1000) };
  saveProfile(updated);
  return updated;
}

export function markRead(p: Profile, paper: DigestResult): Profile {
  const id = paperKey(paper);
  if (p.papersRead.includes(id)) return p;
  const updated = { ...p, papersRead: [id, ...p.papersRead].slice(0, 5000) };
  saveProfile(updated);
  return updated;
}

export function toggleAppliedInClinic(p: Profile, paper: DigestResult): Profile {
  const id = paperKey(paper);
  const has = p.appliedInClinicIds.includes(id);
  const updated = {
    ...p,
    appliedInClinicIds: has
      ? p.appliedInClinicIds.filter((x) => x !== id)
      : [id, ...p.appliedInClinicIds],
  };
  saveProfile(updated);
  return updated;
}

export function paperKey(paper: { id?: string | null; title?: string }): string {
  return paper.id || (paper.title || "").slice(0, 80);
}

export function isSaved(p: Profile, paper: DigestResult): boolean {
  const id = paperKey(paper);
  return p.savedPapers.some((s) => paperKey(s) === id);
}

export function isDismissed(p: Profile, paper: DigestResult): boolean {
  return p.dismissedIds.includes(paperKey(paper));
}

export function isRead(p: Profile, paper: DigestResult): boolean {
  return p.papersRead.includes(paperKey(paper));
}
