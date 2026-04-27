# Ask Med

**Evidence, summarized for clinical practice.**

Ask Med turns the firehose of medical research into a 3-second-per-card scan. We pull the latest open-access papers from Europe PMC and use AI to extract the clinically-relevant signal — what the study actually means at the bedside — for time-poor clinicians who'd otherwise spend their downtime scrolling Instagram.

## The problem

A practicing clinician needs to stay current, but:

- ~3,000 new biomedical papers are indexed per day.
- The average abstract is ~250 words of methods-heavy prose.
- The few minutes a clinician has between patients aren't enough to read even one carefully.
- Existing CME tools are slow, paywalled, or written for academics.

The result: most clinicians fall behind. Ask Med closes the gap by summarizing each paper into a single screen designed for fast scanning in a clinical environment.

## What it does

For any specialty (Cardiology, Nephrology, Endocrinology, etc.), Ask Med fetches the most recent open-access papers and reframes each one into three perspectives a clinician actually thinks in:

| Tab | What it answers |
|---|---|
| ⚡ **Actionable Takeaway** | "What should I *do* differently because of this paper?" |
| 📈 **Risk Insight** | "What risk association or effect size does this establish?" |
| 🔍 **Diagnostic Clue** | "Does this change how I diagnose or risk-stratify?" |

Each card also surfaces the four pieces of information that decide whether the evidence is worth acting on:

- **Population** — who was studied (e.g. "≥65 years", "T2DM patients")
- **Study Type** — RCT, cohort, meta-analysis, etc.
- **Sample Size** — at-a-glance numbers, not buried in a table
- **Confidence** — Low / Moderate / High, derived from the study design

## How it works

```
┌────────────┐   1. Live fetch    ┌──────────────┐   2. Parallel LLM    ┌────────────┐
│ Europe PMC │ ─────────────────▶ │   FastAPI    │ ───────────────────▶ │  GPT-4o    │
│   (REST)   │   open-access      │   backend    │   structured JSON    │  -mini     │
└────────────┘   recent papers    └──────┬───────┘                      └────────────┘
                                         │
                                         │  3. In-memory cache
                                         ▼
                                  ┌──────────────┐
                                  │  Next.js +   │
                                  │   Tailwind   │
                                  │  (mobile-1st)│
                                  └──────────────┘
```

1. **Source.** Live `https://www.ebi.ac.uk/europepmc/webservices/rest/search` queries — real published research, no synthetic content.
2. **Summarization.** Each abstract is sent to GPT-4o-mini with a clinical-research prompt that returns ten structured fields (the three framings, population, study type, sample size, confidence, discipline, and a clinical-relevance paragraph). Up to 10 papers are summarized in parallel per request.
3. **Synthesis.** A second LLM call optionally produces a 1-2 sentence cross-paper synthesis ("two RCTs converge on…; one observational dissents…") — useful for daily-brief style views.
4. **Caching.** Article fetches and summaries are cached in-memory (10 min / 30 min TTL) so repeated requests are instant and cheap.

## Design philosophy

The product is built around a few non-negotiable principles for clinical professional tools:

- **Finite feeds, not infinite.** Each session ends with "you're current" — the opposite of social-media engagement, on purpose.
- **Authority over hype.** Real journals, real DOIs, no marketing-speak in summaries. The prompt explicitly bans words like "groundbreaking" or "revolutionary."
- **3-second scan, 30-second deep-dive.** Card hierarchy is tuned so a clinician can triage in seconds and expand only when something matters.
- **Mobile-first.** Designed for between-patient use — one-handed, dim hospital lighting, dark mode native.
- **No clickbait, no gamification.** Mastery signals (streaks, papers-applied) live quietly in the profile, never as popups.

## Architecture

```
MelisUpToDate/
├── backend/                FastAPI + httpx + OpenAI SDK
│   └── app/
│       ├── main.py         /articles · /summarize · /digest · /health
│       ├── europepmc.py    Europe PMC client + citation builder
│       ├── summarizer.py   Per-paper LLM extraction + cross-paper synthesis
│       └── cache.py        In-memory TTL cache
└── frontend/               Next.js 14 (App Router) + Tailwind + lucide-react
    └── src/
        ├── app/
        │   ├── page.tsx        Discover feed (home)
        │   ├── results/        Free-form search results
        │   ├── saved/          Bookmarked papers
        │   └── profile/        User profile + stats
        ├── components/
        │   ├── ArticleCard.tsx     The 3-tab clinical card
        │   ├── DiscoverHeader.tsx
        │   ├── BottomNav.tsx
        │   ├── FilterSheet.tsx
        │   ├── SpecialtyPicker.tsx
        │   ├── CareerPicker.tsx
        │   └── Logo.tsx
        └── lib/
            ├── api.ts          Backend client
            ├── profile.ts      localStorage profile + streak logic
            └── specialties.ts  25 hand-curated specialties
```

## Status

This is an MVP — single-developer, no auth, no database, in-memory cache. It's runnable in two `npm`/`uvicorn` commands and uses real Europe PMC + OpenAI APIs end-to-end. The roadmap (auth + persistence, push notifications, CME accrual, peer co-signs, native apps) is intentionally out of scope for the current build.

## Credits

Built at the **Health AI Labs by SIIAM** hackathon.

**Team:** Ahmadreza Fardaei · Cagla Durgun · Cansu Akin · Ceren Beyaz · Selin Akay · Melis Sude Oncu · Sude Icduygu
