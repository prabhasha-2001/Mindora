from app.schemas.questions import InteractionType, Question, ValidationResult

CHOICE_INTERACTIONS = {
    InteractionType.multiple_choice,
    InteractionType.visual_pattern,
    InteractionType.rotation_puzzle,
}


def validate_question(question: Question) -> ValidationResult:
    errors: list[str] = []

    if not question.prompt.strip():
        errors.append("Question prompt must not be empty.")
    if not question.explanation.strip():
        errors.append("Question explanation must not be empty.")
    if not question.hint.strip():
        errors.append("Question hint must not be empty.")
    if question.hint.strip().lower() == question.correct_answer.strip().lower():
        errors.append("Hint must not directly reveal the exact correct answer.")

    if question.interaction_type in CHOICE_INTERACTIONS and len(question.options) < 2:
        errors.append("Choice-based questions must include at least 2 options.")

    option_ids = [opt.id.strip().lower() for opt in question.options]
    if len(option_ids) != len(set(option_ids)):
        errors.append("Duplicate option IDs detected.")

    option_labels = [opt.label.strip().lower() for opt in question.options]
    if len(option_labels) != len(set(option_labels)):
        errors.append("Duplicate option labels detected.")

    if question.options and question.correct_answer not in {opt.id for opt in question.options}:
        errors.append("correct_answer must match one of the provided option IDs.")

    if question.scoring.hint_penalty > question.scoring.base_points:
        errors.append("hint_penalty cannot exceed base_points.")

    return ValidationResult(valid=len(errors) == 0, errors=errors)
