from enum import Enum
from typing import Any, Literal

from pydantic import BaseModel, Field


class Difficulty(str, Enum):
    easy = "easy"
    normal = "normal"
    medium = "medium"
    hard = "hard"
    advanced = "advanced"


class QuestionCategory(str, Enum):
    number_patterns = "number_patterns"
    shape_patterns = "shape_patterns"
    visual_reasoning = "visual_reasoning"
    abstract_reasoning = "abstract_reasoning"
    spatial_intelligence = "spatial_intelligence"
    logical_reasoning = "logical_reasoning"
    odd_one_out = "odd_one_out"
    memory_challenges = "memory_challenges"
    attention_tests = "attention_tests"
    mathematical_reasoning = "mathematical_reasoning"
    verbal_reasoning = "verbal_reasoning"
    classification = "classification"
    analogies = "analogies"
    rotation_and_mirror = "rotation_and_mirror"
    sequence_completion = "sequence_completion"
    multi_step_logic = "multi_step_logic"
    interactive_puzzles = "interactive_puzzles"


class InteractionType(str, Enum):
    multiple_choice = "multiple_choice"
    drag_and_drop = "drag_and_drop"
    visual_pattern = "visual_pattern"
    shape_puzzle = "shape_puzzle"
    memory_match = "memory_match"
    rotation_puzzle = "rotation_puzzle"


class QuestionOption(BaseModel):
    id: str = Field(..., min_length=1)
    label: str = Field(..., min_length=1)
    visual: str | None = None
    meta: dict[str, Any] = Field(default_factory=dict)


class ScoringRules(BaseModel):
    base_points: int = Field(default=100, ge=10, le=1000)
    hint_penalty: int = Field(default=20, ge=0, le=200)
    max_attempts: int = Field(default=3, ge=1, le=5)
    xp_reward: int = Field(default=25, ge=5, le=300)
    coin_reward: int = Field(default=10, ge=1, le=100)


class Question(BaseModel):
    id: str = Field(..., min_length=3)
    category: QuestionCategory
    difficulty: Difficulty
    prompt: str = Field(..., min_length=5)
    visual_prompt: list[str] = Field(default_factory=list)
    options: list[QuestionOption] = Field(default_factory=list)
    correct_answer: str = Field(..., min_length=1)
    explanation: str = Field(..., min_length=5)
    hint: str = Field(..., min_length=5)
    scoring: ScoringRules = Field(default_factory=ScoringRules)
    interaction_type: InteractionType = InteractionType.multiple_choice
    world_id: str = "happy-forest"
    source: Literal["authored", "template", "ai"] = "authored"
    assets: list[str] = Field(default_factory=list)


class PublicQuestion(BaseModel):
    id: str
    category: QuestionCategory
    difficulty: Difficulty
    prompt: str
    visual_prompt: list[str]
    options: list[QuestionOption]
    scoring: ScoringRules
    interaction_type: InteractionType
    world_id: str
    source: Literal["authored", "template", "ai"]
    assets: list[str]

    @classmethod
    def from_question(cls, q: Question) -> "PublicQuestion":
        return cls(**q.model_dump(exclude={"correct_answer", "explanation", "hint"}))


class ValidationResult(BaseModel):
    valid: bool
    errors: list[str] = Field(default_factory=list)


class HintRequest(BaseModel):
    question_id: str
    step: int = Field(default=1, ge=1, le=3)


class HintResponse(BaseModel):
    question_id: str
    step: int
    hint: str


class AnswerSubmission(BaseModel):
    question_id: str
    selected_answer: str
    attempt: int = Field(default=1, ge=1, le=5)
    hints_used: int = Field(default=0, ge=0, le=3)
    response_time_ms: int | None = Field(default=None, ge=0)


class AnswerResult(BaseModel):
    question_id: str
    correct: bool
    score_awarded: int
    xp_awarded: int
    coins_awarded: int
    encouragement: str
    explanation: str | None = None
    hint: str | None = None
    allow_retry: bool
    correct_answer: str | None = None
