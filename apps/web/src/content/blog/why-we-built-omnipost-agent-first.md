---
title: Why we built OmniPost agent-first
description: Most content tools bolt on an API as an afterthought. We did the opposite — the API and MCP server are the product, and here's why that changes everything.
date: 2026-05-28
tag: Strategy
---

Every content tool ships a dashboard first and an API later — if at all. The API ends up a thin, half-documented mirror of the UI, missing the features that matter, gated behind an enterprise call.

We built OmniPost the other way around.

## The dashboard is just one client

From day one, the rule was simple: **every internal feature must be drivable equally by a human dashboard and an external agent.** The dashboard you log into and the agent calling our REST API hit the same engine, with the same capabilities. Neither is a second-class citizen.

That sounds like an implementation detail. It isn't. It's a forcing function. When you design for an agent, you can't hide behind a clever UI. The data model has to be clean. The actions have to be explicit. The errors have to be machine-readable. Designing for agents makes the product better for humans too.

## Why now

The shape of software is changing. People aren't just clicking buttons — they're delegating to agents that click the buttons for them. Claude, Cursor, n8n, Make: these are the new operators. If your product can't be driven by them, you're invisible to a fast-growing slice of how work actually gets done.

So OmniPost ships:

- A **versioned REST API** under `/v2`, OpenAPI-documented, authenticated with a single `omnipost-api-key` header.
- An **MCP server** that exposes the same actions as first-class tools: `publish_post`, `schedule_post`, `list_accounts`, `generate_visual`.

Point your agent at it and say "publish this week's content." It will.

## Distribution is the hard part

Here's the bet underneath all of this: anyone can call an LLM to write a post. The defensible work — the part that's genuinely hard — is **publishing that actually lands.** OAuth and token refresh across nine platforms. Per-platform rate limits. Media normalization. Retries with idempotency so a flaky network never double-posts.

We do that hard part, and we put a clean API in front of it. You build the agent. We'll handle distribution.

That's the whole idea.
