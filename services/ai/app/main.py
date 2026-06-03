"""OmniPost AI microservices (FastAPI, PRD §10.5).

Endpoints:
- GET  /health
- POST /write       topic -> multi-platform drafts (FR-03), RAG-augmented
- POST /repurpose   source text -> multi-platform drafts (FR-06)
- POST /image       credit-metered image generation (FR-07)

Orchestrates Anthropic/OpenAI when keys are set; otherwise uses deterministic
fallbacks so the service runs without credentials.
"""

from __future__ import annotations

from fastapi import FastAPI
from pydantic import BaseModel

from .config import get_settings
from .generation import generate_drafts
from .rag import retrieve
from .schemas import (
    ImageRequest,
    ImageResponse,
    RepurposeRequest,
    WriteRequest,
    WriteResponse,
)

app = FastAPI(title="OmniPost AI Services", version="0.2.0")


class Health(BaseModel):
    ok: bool
    service: str
    llm_enabled: bool


@app.get("/health", response_model=Health)
def health() -> Health:
    return Health(ok=True, service="omnipost-ai", llm_enabled=get_settings().has_llm)


@app.post("/write", response_model=WriteResponse)
async def write(req: WriteRequest) -> WriteResponse:
    context = await retrieve(req.topic) if req.use_rag else []
    drafts = await generate_drafts(req.topic, req.platforms, req.voice, context)
    return WriteResponse(drafts=drafts, used_rag=bool(context))


@app.post("/repurpose", response_model=WriteResponse)
async def repurpose(req: RepurposeRequest) -> WriteResponse:
    # Treat the (already-extracted) source text as the topic seed for each platform.
    seed = req.source_text.strip()[:2000]
    drafts = await generate_drafts(seed, req.platforms, req.voice, context=[])
    return WriteResponse(drafts=drafts, used_rag=False)


@app.post("/image", response_model=ImageResponse)
async def image(req: ImageRequest) -> ImageResponse:
    settings = get_settings()
    if settings.openai_api_key:
        try:
            from openai import AsyncOpenAI

            client = AsyncOpenAI(api_key=settings.openai_api_key)
            res = await client.images.generate(
                model="dall-e-3", prompt=req.prompt, size=req.size, n=1
            )
            url = res.data[0].url or ""
            return ImageResponse(url=url, credits_used=1)
        except Exception:
            pass
    # Deterministic placeholder so the flow works without a key.
    seed = abs(hash(req.prompt)) % 1000
    return ImageResponse(
        url=f"https://placehold.co/{req.size}/0A0E1A/3B82F6?text=OmniPost+{seed}",
        credits_used=1,
    )
