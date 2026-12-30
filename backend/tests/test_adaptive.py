from fastapi.testclient import TestClient

from app.main import app
from app.schemas.questions import Difficulty
from app.services.adaptive import CategoryInput, analyze_performance

client = TestClient(app)


def test_adaptive_difficulty_steps_up_and_down() -> None:
    report = analyze_performance(
        [
            CategoryInput(
                category="number_patterns",
                attempts=5,
                correct=5,
                current_difficulty=Difficulty.easy,
            ),
            CategoryInput(
                category="visual_reasoning",
                attempts=4,
                correct=1,
                current_difficulty=Difficulty.medium,
            ),
        ]
    )
    assert report.overall_accuracy == 66.7
    assert "number_patterns" in report.strengths
    assert "visual_reasoning" in report.focus_areas

    rec_map = {r.category: r for r in report.recommendations}
    assert rec_map["number_patterns"].recommended_difficulty == Difficulty.normal
    assert rec_map["visual_reasoning"].recommended_difficulty == Difficulty.normal
    assert rec_map["visual_reasoning"].use_extra_hints is True


def test_stateless_analytics_endpoint() -> None:
    res = client.post(
        "/api/analytics/analyze",
        json=[
            {"category": "odd_one_out", "attempts": 3, "correct": 3, "current_difficulty": "normal"}
        ],
    )
    assert res.status_code == 200
    body = res.json()
    assert body["recommendations"][0]["recommended_difficulty"] == "medium"
    assert "not a clinical IQ score" in body["disclaimer"]
