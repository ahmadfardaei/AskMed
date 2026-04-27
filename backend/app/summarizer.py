import os
import json
import asyncio
from typing import Dict, Any, List
from openai import AsyncOpenAI

SYSTEM_PROMPT = """You are a clinical research assistant.
Given a research abstract, extract structured information formatted for fast scanning by clinicians on mobile.

Return ONLY a JSON object with these exact keys:

- clinical_takeaway: string (the headline; 1 short sentence, active voice, what a clinician would tell a colleague in <12 words. Example: "Frailty increases risk of incident chronic kidney disease in older adults")
- actionable_takeaway: string (1 sentence on what a clinician should DO. Example: "Screen older adults for frailty when assessing CKD risk")
- risk_insight: string (1 sentence on risk association or effect size. Example: "Frailty is independently associated with higher risk of incident CKD")
- diagnostic_clue: string (1 sentence on diagnostic or prognostic value. Example: "Frailty markers may improve early CKD identification in geriatric care")
- population: string (compact, e.g. "≥65 years", "T2DM patients", "Adults with HFpEF", "Pregnant women")
- study_type: string (compact, e.g. "RCT", "Prospective cohort", "Meta-analysis", "Case-control", "Systematic review")
- sample_size: string (compact, e.g. "214,502", "5,842", or "Not reported")
- confidence: string (one of: "low", "moderate", "high")
- discipline: string (single specialty, e.g. "Nephrology", "Cardiology", "Endocrinology")
- clinical_relevance: string (1-2 sentences for the expanded "View details" block)

Rules:
- Be factual. No hype words ("revolutionary", "groundbreaking", "novel"). No hallucination.
- If a field is genuinely missing or not applicable, return "Not specified".
- Confidence guideline: meta-analysis / systematic review / large RCT = high; prospective cohort or moderate-size RCT = moderate; small observational, case-control, or in-vitro = low.
- Keep every field compact for a phone screen. Population ≤ 4 words. Study type ≤ 3 words. Sample size = number or "Not reported".
"""

USER_PROMPT_TEMPLATE = """Abstract:
\"\"\"
{abstract}
\"\"\"

Return only the JSON object, no prose."""


def _fallback_summary(reason: str = "Not specified") -> Dict[str, str]:
    return {
        "clinical_takeaway": reason,
        "actionable_takeaway": "Not specified",
        "risk_insight": "Not specified",
        "diagnostic_clue": "Not specified",
        "population": "Not specified",
        "study_type": "Not specified",
        "sample_size": "Not reported",
        "confidence": "low",
        "discipline": "Not specified",
        "clinical_relevance": "Not specified",
    }


def _get_client() -> AsyncOpenAI:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY not set")
    return AsyncOpenAI(api_key=api_key)


def _normalize_confidence(c: str) -> str:
    c = (c or "").strip().lower()
    if c in ("medium",):
        return "moderate"
    if c in ("low", "moderate", "high"):
        return c
    return "low"


async def summarize_abstract(abstract: str) -> Dict[str, str]:
    if not abstract or len(abstract.strip()) < 30:
        return _fallback_summary("Abstract not available")

    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    client = _get_client()

    try:
        resp = await client.chat.completions.create(
            model=model,
            temperature=0.1,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": USER_PROMPT_TEMPLATE.format(abstract=abstract[:6000])},
            ],
        )
        content = resp.choices[0].message.content or "{}"
        data = json.loads(content)
    except Exception as e:
        return _fallback_summary(f"Summarization failed: {type(e).__name__}")

    out = _fallback_summary()
    for k in out.keys():
        if k in data and data[k] is not None:
            out[k] = str(data[k])
    out["confidence"] = _normalize_confidence(out["confidence"])
    return out


async def summarize_articles(articles: List[Dict[str, Any]], max_calls: int = 10) -> List[Dict[str, Any]]:
    subset = articles[:max_calls]
    tasks = [summarize_abstract(a.get("abstractText", "")) for a in subset]
    summaries = await asyncio.gather(*tasks, return_exceptions=False)

    results = []
    for article, summary in zip(subset, summaries):
        results.append({
            "id": article.get("id"),
            "title": article.get("title"),
            "journalTitle": article.get("journalTitle"),
            "citation": article.get("citation"),
            "firstPublicationDate": article.get("firstPublicationDate"),
            "summary": summary,
            "source_url": article.get("source_url"),
        })
    return results


OVERVIEW_PROMPT = """You are a clinical research editor preparing a daily brief for a {specialty} clinician.

Below are {n} recent paper summaries. In 1–2 sentences, synthesize the main pattern: where do papers converge, where do they disagree, and what is the single most practice-relevant signal?

Be factual and specific (cite study types, sample sizes, drug names if present). No hype words. No filler. End with a period.

Summaries:
{summaries}

Return only the synthesis sentence(s). No preamble."""


async def synthesize_overview(
    summarized: List[Dict[str, Any]],
    specialty: str = "general medicine",
) -> str:
    if not summarized:
        return ""

    bullets = []
    for i, s in enumerate(summarized, 1):
        summ = s.get("summary", {})
        bullets.append(
            f"{i}. {summ.get('clinical_takeaway','')} — {summ.get('study_type','?')} "
            f"(n={summ.get('sample_size','?')}, conf={summ.get('confidence','?')})."
        )
    joined = "\n".join(bullets)

    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    try:
        client = _get_client()
        resp = await client.chat.completions.create(
            model=model,
            temperature=0.2,
            messages=[
                {"role": "system", "content": "You are a clinical research editor. Concise, factual, no hype."},
                {"role": "user", "content": OVERVIEW_PROMPT.format(
                    specialty=specialty, n=len(summarized), summaries=joined
                )},
            ],
        )
        return (resp.choices[0].message.content or "").strip()
    except Exception:
        return ""
