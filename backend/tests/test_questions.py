from fastapi.testclient import TestClient

from app.main import app
from app.schemas.questions import Difficulty, Question, QuestionCategory, QuestionOption
from app.services.question_bank import generate_number_pattern_question, get_all_questions
from app.services.question_validator import validate_question
from app.services.scoring import calculate_stars

client = TestClient(app)


def test_all_authored_questions_are_valid() -> None:
    questions = get_all_questions()
    assert len(questions) >= 12
    for q in questions:
        result = validate_question(q)
        assert result.valid, f"{q.id} failed validation: {result.errors}"


def test_validator_catches_duplicates_and_bad_answer() -> None:
    bad = Question(
        id="bad-q-1",
        category=QuestionCategory.logical_reasoning,
        difficulty=Difficulty.easy,
        prompt="Which one is best?",
        options=[
            QuestionOption(id="a", label="Same"),
            QuestionOption(id="a", label="Same"),
        ],
        correct_answer="z-option",
        explanation="Because it is.",
        hint="z-option",
    )
    res = validate_question(bad)
    assert not res.valid
    assert any("Duplicate option IDs" in e for e in res.errors)
    assert any("Duplicate option labels" in e for e in res.errors)
    assert any("correct_answer" in e for e in res.errors)
    assert any("Hint must not directly reveal" in e for e in res.errors)


def test_template_question_generator_produces_valid_question() -> None:
    q = generate_number_pattern_question(difficulty=Difficulty.medium, seed=7)
    assert q.source == "template"
    assert validate_question(q).valid


def test_questions_api_hides_correct_answer_and_scores_deterministically() -> None:
    res = client.get("/api/questions?world_id=happy-forest&limit=5")
    assert res.status_code == 200
    items = res.json()
    assert len(items) == 5
    assert "correct_answer" not in items[0]

    # Wrong first attempt allows retry and provides hint
    wrong = client.post(
        "/api/questions/submit",
        json={"question_id": "hf-num-01", "selected_answer": "a", "attempt": 1},
    )
    assert wrong.status_code == 200
    wbody = wrong.json()
    assert wbody["correct"] is False
    assert wbody["allow_retry"] is True
    assert wbody["hint"] is not None
    assert wbody["correct_answer"] is None

    # Correct attempt awards score, XP, coins, explanation
    right = client.post(
        "/api/questions/submit",
        json={"question_id": "hf-num-01", "selected_answer": "b", "attempt": 1, "hints_used": 1},
    )
    assert right.status_code == 200
    rbody = right.json()
    assert rbody["correct"] is True
    assert rbody["score_awarded"] == 80
    assert rbody["xp_awarded"] > 0
    assert rbody["explanation"] is not None


def test_categories_and_hint_endpoints() -> None:
    cats = client.get("/api/questions/categories")
    assert cats.status_code == 200
    assert len(cats.json()["categories"]) == 17

    hint = client.post("/api/questions/hint", json={"question_id": "hf-num-01", "step": 2})
    assert hint.status_code == 200
    assert "not the right fit" in hint.json()["hint"]


def test_star_calculation() -> None:
    assert calculate_stars(0, 5) == 0
    assert calculate_stars(2, 5) == 1
    assert calculate_stars(4, 5) == 2
    assert calculate_stars(5, 5) == 3
