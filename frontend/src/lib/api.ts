export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

export type Confidence = "low" | "moderate" | "high";

export interface Summary {
  clinical_takeaway: string;
  actionable_takeaway: string;
  risk_insight: string;
  diagnostic_clue: string;
  population: string;
  study_type: string;
  sample_size: string;
  confidence: Confidence;
  discipline: string;
  clinical_relevance: string;
}

export interface DigestResult {
  id?: string;
  title: string;
  journalTitle: string;
  citation?: string;
  firstPublicationDate: string;
  summary: Summary;
  source_url?: string | null;
}

export interface DigestResponse {
  topic: string;
  results: DigestResult[];
  overview: string;
  cached?: boolean;
}

export async function fetchDigest(opts: {
  topic: string;
  days?: number;
  maxCalls?: number;
  specialty?: string;
}): Promise<DigestResponse> {
  const params = new URLSearchParams({
    topic: opts.topic,
    max_calls: String(opts.maxCalls ?? 10),
  });
  if (opts.days) params.set("days", String(opts.days));
  if (opts.specialty) params.set("specialty", opts.specialty);
  const res = await fetch(`${API_BASE}/digest?${params.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return (await res.json()) as DigestResponse;
}
