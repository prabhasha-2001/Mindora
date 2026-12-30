from fastapi import APIRouter, HTTPException, Query

from app.schemas.questions import (
    AnswerResult,
    AnswerSubmission,
    Difficulty,
    HintRequest,
    HintResponse,
    PublicQuestion,
    Question,
    QuestionCategory,
    ValidationResult,
)
from app.services.question_bank import (
    find_question_by_id,
    generate_number_pattern_question,
    get_all_questions,
)
from app.services.question_validator import validate_question
from app.services.scoring import calculate_reward

router = APIRouter(prefix="/api/questions", tags=["questions"])


@router.get("/categories")
def list_categories() -> dict[str, list[dict[str, str]]]:
    return {
        "categories": [
            {"id": c.value, "label": c.value.replace("_", " ").title()}
            for c in QuestionCategory
        ]
    }


@router.get("", response_model=list[PublicQuestion])
def list_questions(
    category: QuestionCategory | None = None,
    difficulty: Difficulty | None = None,
    world_id: str | None = None,
    limit: int = Query(default=10, ge=1, le=50),
    include_generated: bool = False,
) -> list[PublicQuestion]:
    questions = get_all_questions()
    if category:
        questions = [q for q in questions if q.category == category]
    if difficulty:
        questions = [q for q in questions if q.difficulty == difficulty]
    if world_id:
        questions = [q for q in questions if q.world_id == world_id]

    if include_generated and len(questions) < limit:
        gen_diff = difficulty or Difficulty.easy
        questions.append(generate_number_pattern_question(difficulty=gen_diff, seed=42))

    return [PublicQuestion.from_question(q) for q in questions[:limit]]


@router.post("/hint", response_model=HintResponse)
def get_hint(payload: HintRequest) -> HintResponse:
    question = find_question_by_id(payload.question_id)
    if not question:
        raise HTTPException(status_code=404, detail="Question not found.")

    if payload.step == 1:
        hint_text = question.hint
    elif payload.step == 2:
        wrong_opts = [o.label for o in question.options if o.id != question.correct_answer]
        eliminated = wrong_opts[0] if wrong_opts else None
        hint_text = (
            f"{question.hint} (Tip: '{eliminated}' is not the right fit here.)"
            if eliminated
            else question.hint
        )
    else:
        hint_text = f"You're so close! Look closely at the rule: {question.hint}"

    return HintResponse(question_id=question.id, step=payload.step, hint=hint_text)


@router.post("/submit", response_model=AnswerResult)
def submit_answer(payload: AnswerSubmission) -> AnswerResult:
    question = find_question_by_id(payload.question_id)
    if not question:
        raise HTTPException(status_code=404, detail="Question not found.")

    correct = payload.selected_answer.strip() == question.correct_answer
    score, xp, coins, msg = calculate_reward(
        question=question,
        correct=correct,
        attempt=payload.attempt,
        hints_used=payload.hints_used,
    )
    allow_retry = (not correct) and (payload.attempt < question.scoring.max_attempts)

    return AnswerResult(
        question_id=question.id,
        correct=correct,
        score_awarded=score,
        xp_awarded=xp,
        coins_awarded=coins,
        encouragement=msg,
        explanation=question.explanation if (correct or not allow_retry) else None,
        hint=question.hint if allow_retry else None,
        allow_retry=allow_retry,
        correct_answer=question.correct_answer if (correct or not allow_retry) else None,
    )


@router.post("/validate", response_model=ValidationResult)
def validate_question_payload(question: Question) -> ValidationResult:
    return validate_question(question)
