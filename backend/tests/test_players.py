from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.database import Base, get_db
from app.main import app


def _make_test_client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def test_player_lifecycle_and_export() -> None:
    client = _make_test_client()
    try:
        created = client.post("/api/players", json={"nickname": "Luna", "mascot_id": "owl"})
        assert created.status_code == 201
        pid = created.json()["id"]
        assert created.json()["nickname"] == "Luna"
        assert created.json()["mascot_id"] == "owl"

        updated = client.patch(f"/api/players/{pid}", json={"nickname": "StarLuna", "settings": {"sound": True}})
        assert updated.status_code == 200
        assert updated.json()["nickname"] == "StarLuna"

        after_attempt = client.post(
            f"/api/players/{pid}/attempt",
            json={
                "question_id": "hf-num-01",
                "category": "number_patterns",
                "difficulty": "easy",
                "correct": True,
                "hints_used": 0,
                "response_time_ms": 3200,
                "xp_awarded": 25,
                "coins_awarded": 10,
            },
        )
        assert after_attempt.status_code == 200
        body = after_attempt.json()
        assert body["xp"] == 25
        assert "first_puzzle" in body["achievements"]
        assert body["category_performance"][0]["accuracy"] == 100.0

        after_lvl = client.post(f"/api/players/{pid}/levels/hf-1/complete", json={"stars": 3, "score": 300})
        assert after_lvl.status_code == 200
        assert after_lvl.json()["total_stars"] == 3
        assert "three_star_hero" in after_lvl.json()["achievements"]

        export = client.get(f"/api/players/{pid}/export")
        assert export.status_code == 200
        assert export.json()["attempts_count"] == 1
    finally:
        app.dependency_overrides.clear()
