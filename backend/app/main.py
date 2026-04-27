import os
import hashlib
import json
from typing import List, Optional, Dict, Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .europepmc import fetch_articles
from .summarizer import summarize_articles, synthesize_overview
from .cache import articles_cache, summaries_cache

load_dotenv()

app = FastAPI(title="Medical Research Digest API", version="0.1.0")

cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in cors_origins],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Article(BaseModel):
    id: Optional[str] = None
    title: str = ""
    abstractText: str = ""
    journalTitle: str = ""
    citation: Optional[str] = ""
    firstPublicationDate: str = ""
    doi: Optional[str] = None
    source_url: Optional[str] = None
    authorString: Optional[str] = ""


class SummarizeRequest(BaseModel):
    articles: List[Article]
    max_calls: int = Field(default=10, ge=1, le=20)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/articles")
async def get_articles(
    topic: str = Query(..., min_length=2),
    days: Optional[int] = Query(None, ge=1, le=3650),
):
    key = f"{topic.lower().strip()}::{days or 'all'}"
    cached = articles_cache.get(key)
    if cached is not None:
        return {"topic": topic, "count": len(cached), "articles": cached, "cached": True}

    try:
        articles = await fetch_articles(topic.strip(), page_size=20, days=days)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Europe PMC fetch failed: {e}")

    articles_cache.set(key, articles)
    return {"topic": topic, "count": len(articles), "articles": articles, "cached": False}


def _hash_articles(items: List[Dict[str, Any]]) -> str:
    payload = json.dumps([i.get("id") or i.get("title", "")[:80] for i in items], sort_keys=True)
    return hashlib.sha256(payload.encode()).hexdigest()


@app.post("/summarize")
async def post_summarize(req: SummarizeRequest):
    if not req.articles:
        return {"results": []}

    items = [a.model_dump() for a in req.articles]
    cache_key = _hash_articles(items[: req.max_calls])
    cached = summaries_cache.get(cache_key)
    if cached is not None:
        return {"results": cached, "cached": True}

    try:
        results = await summarize_articles(items, max_calls=req.max_calls)
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Summarization failed: {e}")

    summaries_cache.set(cache_key, results)
    return {"results": results, "cached": False}


@app.get("/digest")
async def digest(
    topic: str = Query(..., min_length=2),
    days: Optional[int] = Query(None, ge=1, le=3650),
    max_calls: int = Query(10, ge=1, le=20),
    specialty: Optional[str] = Query(None),
    with_overview: bool = Query(True),
):
    """Convenience endpoint: fetch + summarize + (optional) synthesize overview."""
    key = f"{topic.lower().strip()}::{days or 'all'}"
    articles = articles_cache.get(key)
    if articles is None:
        try:
            articles = await fetch_articles(topic.strip(), page_size=20, days=days)
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Europe PMC fetch failed: {e}")
        articles_cache.set(key, articles)

    if not articles:
        return {"topic": topic, "results": [], "overview": ""}

    cache_key = _hash_articles(articles[:max_calls]) + f"::{specialty or ''}::{int(with_overview)}"
    cached = summaries_cache.get(cache_key)
    if cached is not None:
        return {"topic": topic, **cached, "cached": True}

    try:
        results = await summarize_articles(articles, max_calls=max_calls)
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Summarization failed: {e}")

    overview = ""
    if with_overview and results:
        overview = await synthesize_overview(results, specialty=specialty or topic)

    payload = {"results": results, "overview": overview}
    summaries_cache.set(cache_key, payload)
    return {"topic": topic, **payload, "cached": False}
