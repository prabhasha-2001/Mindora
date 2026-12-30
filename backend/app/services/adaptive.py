from pydantic import BaseModel, Field

from app.schemas.questions import Difficulty

DIFFICULTY_ORDER = [
    Difficulty.easy,
    Difficulty.normal,
    Difficulty.medium,
    Difficulty.hard,
    Difficulty.advanced,
]


class CategoryInput(BaseModel):
    category: str
    attempts: int = Field(ge=0)
    correct: int = Field(ge=0)
    hints_used: int = Field(default=0, ge=0)
    avg_time_ms: int = Field(default=0, ge=0)
    current_difficulty: Difficulty = Difficulty.easy


class CategoryInsight(BaseModel):
    category: str
    attempts: int
    accuracy: float
    status: str  # "strength" | "growing" | "practice"
    recommended_difficulty: Difficulty
    use_extra_hints: bool
    tip: str


class LearningReport(BaseModel):
    overall_accuracy: float
    total_attempts: int
    strengths: list[str]
    focus_areas: list[str]
    coach_message: str
    recommendations: list[CategoryInsight]
    disclaimer: str = (
        "Results reflect reasoning skill progress, brain-training performance, "
        "and game achievements — not a clinical IQ score."
    )


def _step_difficulty(current: Difficulty, delta: int) -> Difficulty:
    idx = DIFFICULTY_ORDER.index(current)
    new_idx = max(0, min(len(DIFFICULTY_ORDER) - 1, idx + delta))
    return DIFFICULTY_ORDER[new_idx]


def analyze_performance(stats: list[CategoryInput]) -> LearningReport:
    total_attempts = sum(s.attempts for s in stats)
    total_correct = sum(s.correct for s in stats)
    overall_acc = round((total_correct / total_attempts) * 100, 1) if total_attempts else 0.0

    insights: list[CategoryInsight] = []
    strengths: list[str] = []
    focus_areas: list[str] = []

    for s in stats:
        if s.attempts == 0:
            continue
        acc = round((s.correct / s.attempts) * 100, 1)
        hint_rate = s.hints_used / s.attempts
        label = s.category.replace("_", " ").title()

        if acc >= 80 and s.attempts >= 2:
            status = "strength"
            rec_diff = _step_difficulty(s.current_difficulty, 1)
            extra_hints = False
            tip = f"Awesome! Ready for a slightly trickier {label} puzzle."
            strengths.append(s.category)
        elif acc < 50:
            status = "practice"
            rec_diff = _step_difficulty(s.current_difficulty, -1)
            extra_hints = True
            tip = f"Let's warm up with gentler {label} clues and step-by-step explanations."
            focus_areas.append(s.category)
        else:
            status = "growing"
            rec_diff = s.current_difficulty
            extra_hints = hint_rate > 0.7
            tip = f"Steady progress in {label}! A couple more tries will lock it in."

        insights.append(
            CategoryInsight(
                category=s.category,
                attempts=s.attempts,
                accuracy=acc,
                status=status,
                recommended_difficulty=rec_diff,
                use_extra_hints=extra_hints,
                tip=tip,
            )
        )

    if total_attempts == 0:
        coach = "Play your first level in Happy Forest and I'll tailor fun challenges for you!"
    elif focus_areas:
        first_focus = focus_areas[0].replace("_", " ")
        coach = f"You're doing great! Let's spend a relaxed round practicing {first_focus} together."
    elif strengths:
        coach = "Sparkling progress! You're ready to unlock tougher puzzles and earn bonus stars."
    else:
        coach = "Nice momentum! Keep exploring new puzzle categories at your own pace."

    return LearningReport(
        overall_accuracy=overall_acc,
        total_attempts=total_attempts,
        strengths=strengths,
        focus_areas=focus_areas,
        coach_message=coach,
        recommendations=insights,
    )
