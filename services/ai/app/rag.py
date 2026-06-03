"""pgvector-backed RAG over the high-performing-post corpus (PRD §10.5).

Uses pgvector inside the primary Postgres (no dedicated vector DB in v1). The
AI service owns the `rag_corpus` table via idempotent DDL so the Drizzle-managed
app schema and its pglite tests stay independent of the vector extension.
Degrades gracefully to no-retrieval when DATABASE_URL is unset.
"""

from __future__ import annotations

import hashlib

from .config import get_settings

EMBED_DIM = 1536


def _stub_embedding(text: str) -> list[float]:
    """Deterministic pseudo-embedding for local/dev use (no API key required)."""
    vec = [0.0] * EMBED_DIM
    for token in text.lower().split():
        h = int(hashlib.sha256(token.encode()).hexdigest(), 16)
        vec[h % EMBED_DIM] += 1.0
    norm = sum(v * v for v in vec) ** 0.5 or 1.0
    return [v / norm for v in vec]


async def embed_text(text: str) -> list[float]:
    settings = get_settings()
    if settings.openai_api_key:
        try:
            from openai import AsyncOpenAI

            client = AsyncOpenAI(api_key=settings.openai_api_key)
            res = await client.embeddings.create(model=settings.embedding_model, input=text)
            return res.data[0].embedding
        except Exception:
            pass
    return _stub_embedding(text)


def _ensure_corpus(conn) -> None:  # type: ignore[no-untyped-def]
    with conn.cursor() as cur:
        cur.execute("CREATE EXTENSION IF NOT EXISTS vector")
        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS rag_corpus (
                id BIGSERIAL PRIMARY KEY,
                content TEXT NOT NULL,
                meta JSONB,
                embedding vector({EMBED_DIM})
            )
            """
        )
    conn.commit()


async def retrieve(query: str, k: int = 3) -> list[str]:
    """Return up to k high-performing example posts most similar to the query."""
    settings = get_settings()
    if not settings.database_url:
        return []
    try:
        import psycopg

        embedding = await embed_text(query)
        literal = "[" + ",".join(str(x) for x in embedding) + "]"
        with psycopg.connect(settings.database_url) as conn:
            _ensure_corpus(conn)
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT content FROM rag_corpus ORDER BY embedding <=> %s::vector LIMIT %s",
                    (literal, k),
                )
                return [row[0] for row in cur.fetchall()]
    except Exception:
        return []
