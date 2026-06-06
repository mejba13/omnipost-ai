---
title: The publishing reliability layer
description: A look under the hood at the durable, queue-based engine that gets OmniPost to a ≥99% publish success rate — and why we treat publishing as a delayed-job problem, never request/response.
date: 2026-05-12
tag: Engineering
---

When you press "publish" in OmniPost, it feels instant. Behind that button is the part of the product we're most proud of: a durable publishing engine engineered to land your content reliably, across nine platforms that all fail in different ways.

Here's how it works — and why we built it the way we did.

## Publishing is a delayed-job problem

The first design decision was the most important one: **publishing is never request/response.** A naive scheduler tries to post the moment your job fires, inside a web request, and prays the platform's API is up. When it isn't, the post is silently lost.

Instead, every publish becomes a **durable job** in a queue. The dashboard and the API do one thing — mark a post as `scheduled`. A separate worker sweeps for due posts and enqueues them. This keeps the queue out of the request path entirely, and means a deploy, a restart, or a downstream outage never drops your content on the floor.

## The hard parts, owned end to end

Each platform is a small adversary with its own rules. The engine absorbs that complexity so you never see it:

- **OAuth & token refresh.** Tokens are encrypted at rest and refreshed *before* they expire, so a stale credential never causes a silent failure.
- **Rate limits.** Per-platform back-pressure and circuit breakers, so one platform hitting its ceiling can't cascade into the others.
- **Media normalization.** Aspect ratios, durations, and thread semantics are translated to each platform's spec before the post ever leaves.
- **Retries with idempotency.** Jobs retry with exponential backoff, keyed by a dedupe ID — so a retried job *re-attempts* but never *double-posts*.

## Graceful degradation by design

If LinkedIn is down but X is healthy, your X post still goes out. A post fans out to one target per connected account, each with its own independent status. One platform's bad day doesn't take the rest of your week with it — and you get a clear, per-target status instead of an all-or-nothing failure.

## Why the abstraction matters

Underneath, publishing sits behind a provider interface. Today some platforms route through a self-hosted aggregator; over time we replace the high-volume ones with native integrations — without changing a line of the code above it. The reliability contract stays the same while the implementation gets better underneath you.

The result is a number we hold ourselves to: **a ≥99% publish success rate.** Not because the platforms are reliable — they aren't — but because the layer in front of them is.
