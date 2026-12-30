from app.schemas.questions import Difficulty, Question, ScoringRules

ENCOURAGE_CORRECT = [
    "Sparkling thinking! You nailed it!",
    "Awesome reasoning! Your brain just leveled up!",
    "Woohoo! That pattern couldn't hide from you!",
    "Brilliant work, explorer!",
]

ENCOURAGE_RETRY = [
    "Nice try! Let's look one more time together.",
    "Almost there! Check the hint for a friendly clue.",
    "Great effort! Every try makes your brain stronger.",
]

ENCOURAGE_FINAL = [
    "Good try! Here's how the puzzle works so you'll spot it next time.",
    "Learning win! Take a peek at the friendly explanation below.",
]

DIFFICULTY_MULTIPLIER: dict[Difficulty, float] = {
    Difficulty.easy: 1.0,
    Difficulty.normal: 1.15,
    Difficulty.medium: 1.3,
    Difficulty.hard: 1.5,
    Difficulty.advanced: 1.75,
}


def calculate_reward(
    question: Question,
    correct: bool,
    attempt: int,
    hints_used: int,
) -> tuple[int, int, int, str]:
    rules: ScoringRules = question.scoring
    mult = DIFFICULTY_MULTIPLIER.get(question.difficulty, 1.0)

    if not correct:
        allow_retry = attempt < rules.max_attempts
        msg = (
            ENCOURAGE_RETRY[(attempt - 1) % len(ENCOURAGE_RETRY)]
            if allow_retry
            else ENCOURAGE_FINAL[0]
        )
        # Small participation XP even on final attempt to encourage learning
        xp = 5 if not allow_retry else 0
        return 0, xp, 0, msg

    attempt_factor = max(0.5, 1.0 - (attempt - 1) * 0.2)
    raw_score = rules.base_points * mult * attempt_factor - hints_used * rules.hint_penalty
    score = max(10, int(round(raw_score)))
    xp = max(5, int(round(rules.xp_reward * mult * attempt_factor)))
    coins = max(2, int(round(rules.coin_reward * (1.0 if attempt == 1 else 0.7))))
    msg = ENCOURAGE_CORRECT[(score + attempt) % len(ENCOURAGE_CORRECT)]
    return score, xp, coins, msg


def calculate_stars(correct_count: int, total_count: int) -> int:
    if total_count <= 0 or correct_count <= 0:
        return 0
    ratio = correct_count / total_count
    if ratio >= 0.9:
        return 3
    if ratio >= 0.65:
        return 2
    return 1
