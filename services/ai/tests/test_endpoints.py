from fastapi.testclient import TestClient

from app.main import app
from app.schemas import PLATFORM_MAX_CHARS

client = TestClient(app)


def test_health() -> None:
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["ok"] is True and body["service"] == "omnipost-ai"


def test_write_returns_drafts_per_platform_within_limits() -> None:
    res = client.post(
        "/write",
        json={"topic": "how solopreneurs build distribution", "platforms": ["twitter", "linkedin"]},
    )
    assert res.status_code == 200
    drafts = res.json()["drafts"]
    assert set(drafts) == {"twitter", "linkedin"}
    assert 0 < len(drafts["twitter"]["text"]) <= PLATFORM_MAX_CHARS["twitter"]
    assert len(drafts["linkedin"]["text"]) <= PLATFORM_MAX_CHARS["linkedin"]


def test_repurpose_generates_for_requested_platforms() -> None:
    res = client.post(
        "/repurpose",
        json={"source_text": "A long article about shipping fast.", "platforms": ["threads"]},
    )
    assert res.status_code == 200
    assert "threads" in res.json()["drafts"]


def test_image_returns_url_and_credit_cost() -> None:
    res = client.post("/image", json={"prompt": "a midnight gradient logo"})
    assert res.status_code == 200
    body = res.json()
    assert body["url"].startswith("http")
    assert body["credits_used"] == 1


def test_write_validates_input() -> None:
    res = client.post("/write", json={"topic": "x", "platforms": []})
    assert res.status_code == 422
