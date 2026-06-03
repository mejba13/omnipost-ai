"""LLM orchestration for writing + repurposing (PRD §10.5).

Orchestrates Anthropic / OpenAI when keys are configured, and falls back to a
deterministic local generator otherwise so the service is runnable and testable
without external credentials.
"""

from __future__ import annotations

from .config import get_settings
from .schemas import PLATFORM_MAX_CHARS, Draft


def _system_prompt(platform: str, voice: str | None, context: list[str]) -> str:
    limit = PLATFORM_MAX_CHARS.get(platform, 2000)
    parts = [
        f"You are an expert {platform} writer for OmniPost.",
        f"Write a single {platform} post under {limit} characters.",
        "Voice: confident, concise, operator-to-operator. Verbs over adjectives. No hype.",
    ]
    if voice:
        parts.append(f"Match this user voice profile: {voice}")
    if context:
        parts.append("Draw on these high-performing examples:\n" + "\n---\n".join(context))
    return " ".join(parts)


def _stub(topic: str, platform: str) -> str:
    base = f"{topic}\n\nHere's why it matters for {platform} — and the one move to make today."
    return base[: PLATFORM_MAX_CHARS.get(platform, 2000)]


async def _anthropic(prompt: str, user: str, model: str, key: str) -> str:
    from anthropic import AsyncAnthropic

    client = AsyncAnthropic(api_key=key)
    msg = await client.messages.create(
        model=model,
        max_tokens=1024,
        system=prompt,
        messages=[{"role": "user", "content": user}],
    )
    return "".join(block.text for block in msg.content if block.type == "text").strip()


async def _openai(prompt: str, user: str, model: str, key: str) -> str:
    from openai import AsyncOpenAI

    client = AsyncOpenAI(api_key=key)
    res = await client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": user},
        ],
    )
    return (res.choices[0].message.content or "").strip()


async def generate_for_platform(
    topic: str, platform: str, voice: str | None, context: list[str]
) -> Draft:
    settings = get_settings()
    limit = PLATFORM_MAX_CHARS.get(platform, 2000)
    user = f"Topic: {topic}"
    system = _system_prompt(platform, voice, context)

    try:
        if settings.anthropic_api_key:
            text = await _anthropic(system, user, settings.anthropic_model, settings.anthropic_api_key)
        elif settings.openai_api_key:
            text = await _openai(system, user, settings.openai_model, settings.openai_api_key)
        else:
            text = _stub(topic, platform)
    except Exception:
        text = _stub(topic, platform)

    return Draft(text=text[:limit], mediaUrls=[])


async def generate_drafts(
    topic: str, platforms: list[str], voice: str | None, context: list[str]
) -> dict[str, Draft]:
    return {p: await generate_for_platform(topic, p, voice, context) for p in platforms}
