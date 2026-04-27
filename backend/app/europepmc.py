import httpx
from typing import List, Dict, Any, Optional

EUROPE_PMC_URL = "https://www.ebi.ac.uk/europepmc/webservices/rest/search"


def _build_source_url(item: Dict[str, Any]) -> Optional[str]:
    full_text_list = item.get("fullTextUrlList", {}).get("fullTextUrl", [])
    if isinstance(full_text_list, list):
        for ft in full_text_list:
            if ft.get("availability", "").lower() == "open access" and ft.get("url"):
                return ft["url"]
        if full_text_list and full_text_list[0].get("url"):
            return full_text_list[0]["url"]
    doi = item.get("doi")
    if doi:
        return f"https://doi.org/{doi}"
    pmid = item.get("pmid")
    if pmid:
        return f"https://europepmc.org/article/MED/{pmid}"
    pmcid = item.get("pmcid")
    if pmcid:
        return f"https://europepmc.org/article/PMC/{pmcid}"
    return None


def _build_citation(item: Dict[str, Any]) -> str:
    ji = item.get("journalInfo") or {}
    journal = (ji.get("journal") or {}).get("medlineAbbreviation") or item.get("journalTitle") or ""
    year = ji.get("yearOfPublication") or (item.get("firstPublicationDate", "")[:4] or "")
    volume = ji.get("volume") or ""
    issue = ji.get("issue") or ""
    pages = item.get("pageInfo") or ""

    parts = [journal] if journal else []
    if year:
        parts.append(f". {year}") if parts else parts.append(year)
    if volume:
        parts.append(f";{volume}")
    if issue:
        parts.append(f"({issue})")
    if pages:
        parts.append(f":{pages}")
    out = "".join(parts).strip()
    if out and not out.endswith("."):
        out += "."
    return out


def _clean_article(item: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": item.get("id") or item.get("pmid") or item.get("pmcid"),
        "title": item.get("title", "").rstrip("."),
        "abstractText": item.get("abstractText", ""),
        "journalTitle": item.get("journalTitle", ""),
        "citation": _build_citation(item),
        "firstPublicationDate": item.get("firstPublicationDate", ""),
        "doi": item.get("doi"),
        "source_url": _build_source_url(item),
        "authorString": item.get("authorString", ""),
    }


async def fetch_articles(
    topic: str,
    page_size: int = 20,
    days: Optional[int] = None,
) -> List[Dict[str, Any]]:
    query = f'({topic}) AND OPEN_ACCESS:Y AND HAS_ABSTRACT:Y'
    if days:
        query += f' AND (FIRST_PDATE:[NOW-{days}DAYS TO NOW])'

    params = {
        "query": query,
        "format": "json",
        "resultType": "core",
        "pageSize": str(page_size),
        "sort": "FIRST_PDATE_D desc",
    }

    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.get(EUROPE_PMC_URL, params=params)
        resp.raise_for_status()
        data = resp.json()

    results = data.get("resultList", {}).get("result", [])
    cleaned = [_clean_article(r) for r in results if r.get("abstractText")]
    return cleaned
