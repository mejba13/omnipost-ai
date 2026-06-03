"""Request/response models shared across AI endpoints."""

from __future__ import annotations

from pydantic import BaseModel, Field

# Launch platforms (PRD §21 Q5) + the full target set. Mirrors packages/api validation.
PLATFORM_MAX_CHARS: dict[str, int] = {
    "twitter": 280,
    "linkedin": 3000,
    "instagram": 2200,
    "threads": 500,
    "tiktok": 2200,
    "youtube": 5000,
    "facebook": 63206,
    "reddit": 40000,
    "bluesky": 300,
}


class Draft(BaseModel):
    text: str
    mediaUrls: list[str] = Field(default_factory=list)


class WriteRequest(BaseModel):
    topic: str = Field(min_length=3, max_length=500)
    platforms: list[str] = Field(min_length=1)
    voice: str | None = None
    use_rag: bool = True


class WriteResponse(BaseModel):
    drafts: dict[str, Draft]
    used_rag: bool = False


class RepurposeRequest(BaseModel):
    # One source kind (FR-06): raw text, or a URL/transcript already extracted to text.
    source_text: str = Field(min_length=1)
    platforms: list[str] = Field(min_length=1)
    voice: str | None = None


class ImageRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=1000)
    size: str = "1024x1024"


class ImageResponse(BaseModel):
    url: str
    credits_used: int
