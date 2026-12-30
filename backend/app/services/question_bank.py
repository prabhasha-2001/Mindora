import random

from app.schemas.questions import (
    Difficulty,
    InteractionType,
    Question,
    QuestionCategory,
    QuestionOption,
)
from app.services.question_validator import validate_question

AUTHORED_QUESTIONS: list[Question] = [
    Question(
        id="hf-num-01",
        category=QuestionCategory.number_patterns,
        difficulty=Difficulty.easy,
        prompt="Which number comes next on the stepping stones?",
        visual_prompt=["2", "4", "6", "8", "?"],
        options=[
            QuestionOption(id="a", label="9"),
            QuestionOption(id="b", label="10"),
            QuestionOption(id="c", label="12"),
            QuestionOption(id="d", label="11"),
        ],
        correct_answer="b",
        explanation="Each stone adds 2 more! 2 → 4 → 6 → 8 → 10.",
        hint="Try counting how many numbers you jump between 2 and 4.",
        world_id="happy-forest",
    ),
    Question(
        id="hf-shp-01",
        category=QuestionCategory.shape_patterns,
        difficulty=Difficulty.easy,
        prompt="What shape keeps Mindi's forest garland repeating?",
        visual_prompt=["🔴", "🔵", "🔴", "🔵", "?"],
        options=[
            QuestionOption(id="a", label="Red Circle", visual="🔴"),
            QuestionOption(id="b", label="Blue Circle", visual="🔵"),
            QuestionOption(id="c", label="Yellow Star", visual="⭐"),
            QuestionOption(id="d", label="Green Leaf", visual="🍃"),
        ],
        correct_answer="a",
        explanation="The garland alternates red, blue, red, blue — so red comes next!",
        hint="Look at the color right before the last blue circle.",
        interaction_type=InteractionType.visual_pattern,
        world_id="happy-forest",
    ),
    Question(
        id="hf-odd-01",
        category=QuestionCategory.odd_one_out,
        difficulty=Difficulty.easy,
        prompt="Which item does NOT belong in the fruit basket?",
        visual_prompt=["🍎", "🍌", "🍇", "🥕"],
        options=[
            QuestionOption(id="a", label="Apple", visual="🍎"),
            QuestionOption(id="b", label="Banana", visual="🍌"),
            QuestionOption(id="c", label="Grapes", visual="🍇"),
            QuestionOption(id="d", label="Carrot", visual="🥕"),
        ],
        correct_answer="d",
        explanation="Apple, banana, and grapes are fruits — a carrot is a vegetable!",
        hint="Three of these grow as sweet fruits, and one grows underground.",
        world_id="happy-forest",
    ),
    Question(
        id="hf-log-01",
        category=QuestionCategory.logical_reasoning,
        difficulty=Difficulty.easy,
        prompt="Pip has more berries than Ollie. Bambu has more berries than Pip. Who has the most?",
        options=[
            QuestionOption(id="a", label="Pip"),
            QuestionOption(id="b", label="Ollie"),
            QuestionOption(id="c", label="Bambu"),
            QuestionOption(id="d", label="All equal"),
        ],
        correct_answer="c",
        explanation="Order from fewest to most: Ollie < Pip < Bambu. So Bambu has the most!",
        hint="Line up the three friends from fewest berries to most berries.",
        world_id="happy-forest",
    ),
    Question(
        id="hf-ana-01",
        category=QuestionCategory.analogies,
        difficulty=Difficulty.normal,
        prompt="Bird is to Sky as Fish is to ... ?",
        visual_prompt=["🐦 → ☁️", "🐟 → ?"],
        options=[
            QuestionOption(id="a", label="Tree", visual="🌳"),
            QuestionOption(id="b", label="Water", visual="💧"),
            QuestionOption(id="c", label="Cloud", visual="☁️"),
            QuestionOption(id="d", label="Sand", visual="🏖️"),
        ],
        correct_answer="b",
        explanation="Birds travel through the sky, and fish swim through water!",
        hint="Think about where each animal lives and moves.",
        world_id="happy-forest",
    ),
    Question(
        id="hf-mth-01",
        category=QuestionCategory.mathematical_reasoning,
        difficulty=Difficulty.normal,
        prompt="Acorn hides 3 nuts in each of 4 hollow trees. How many nuts are hidden in total?",
        options=[
            QuestionOption(id="a", label="7"),
            QuestionOption(id="b", label="9"),
            QuestionOption(id="c", label="12"),
            QuestionOption(id="d", label="16"),
        ],
        correct_answer="c",
        explanation="4 groups of 3 is 3 + 3 + 3 + 3 = 12 nuts!",
        hint="Try adding 3 four separate times.",
        world_id="happy-forest",
    ),
    Question(
        id="pm-seq-01",
        category=QuestionCategory.sequence_completion,
        difficulty=Difficulty.normal,
        prompt="Complete the growing forest pattern:",
        visual_prompt=["🌱", "🌱🌱", "🌱🌱🌱", "?"],
        options=[
            QuestionOption(id="a", label="2 Sprouts", visual="🌱🌱"),
            QuestionOption(id="b", label="4 Sprouts", visual="🌱🌱🌱🌱"),
            QuestionOption(id="c", label="5 Sprouts", visual="🌱🌱🌱🌱🌱"),
            QuestionOption(id="d", label="1 Sprout", visual="🌱"),
        ],
        correct_answer="b",
        explanation="Each step adds 1 more sprout: 1, 2, 3, then 4!",
        hint="Count the sprouts in each box from left to right.",
        interaction_type=InteractionType.visual_pattern,
        world_id="puzzle-meadow",
    ),
    Question(
        id="pm-rot-01",
        category=QuestionCategory.rotation_and_mirror,
        difficulty=Difficulty.medium,
        prompt="An arrow points UP (⬆️). Turn it one quarter-turn clockwise. Where does it point?",
        visual_prompt=["⬆️", "↻ 90°", "?"],
        options=[
            QuestionOption(id="a", label="Right", visual="➡️"),
            QuestionOption(id="b", label="Left", visual="⬅️"),
            QuestionOption(id="c", label="Down", visual="⬇️"),
            QuestionOption(id="d", label="Up", visual="⬆️"),
        ],
        correct_answer="a",
        explanation="Moving clockwise from 12 o'clock (up) reaches 3 o'clock (right)!",
        hint="Picture a clock hand starting at 12 and moving forward to 3.",
        interaction_type=InteractionType.rotation_puzzle,
        world_id="puzzle-meadow",
    ),
    Question(
        id="cc-abs-01",
        category=QuestionCategory.abstract_reasoning,
        difficulty=Difficulty.medium,
        prompt="Find the next number in this doubling crystal sequence:",
        visual_prompt=["3", "6", "12", "24", "?"],
        options=[
            QuestionOption(id="a", label="30"),
            QuestionOption(id="b", label="36"),
            QuestionOption(id="c", label="48"),
            QuestionOption(id="d", label="42"),
        ],
        correct_answer="c",
        explanation="Each number doubles (×2): 24 × 2 = 48!",
        hint="Compare each pair: how does 6 relate to 3, and 12 relate to 6?",
        world_id="crystal-cave",
    ),
    Question(
        id="ck-spa-01",
        category=QuestionCategory.spatial_intelligence,
        difficulty=Difficulty.medium,
        prompt="A cube has how many flat square faces?",
        options=[
            QuestionOption(id="a", label="4"),
            QuestionOption(id="b", label="6"),
            QuestionOption(id="c", label="8"),
            QuestionOption(id="d", label="12"),
        ],
        correct_answer="b",
        explanation="A cube (like a die!) has 6 faces: top, bottom, front, back, left, and right.",
        hint="Think of the numbers printed on a standard game die.",
        world_id="cloud-kingdom",
    ),
    Question(
        id="sa-num-01",
        category=QuestionCategory.number_patterns,
        difficulty=Difficulty.hard,
        prompt="What number completes this rocket Fibonacci trail?",
        visual_prompt=["1", "1", "2", "3", "5", "8", "?"],
        options=[
            QuestionOption(id="a", label="11"),
            QuestionOption(id="b", label="12"),
            QuestionOption(id="c", label="13"),
            QuestionOption(id="d", label="15"),
        ],
        correct_answer="c",
        explanation="Each number is the sum of the two before it: 5 + 8 = 13!",
        hint="Add the last two visible numbers together.",
        world_id="space-adventure",
    ),
    Question(
        id="mi-msl-01",
        category=QuestionCategory.multi_step_logic,
        difficulty=Difficulty.hard,
        prompt="Mochi had 10 shells. She gave 3 to Mindi and then found 2 more pairs of shells. How many shells does Mochi have now?",
        options=[
            QuestionOption(id="a", label="9"),
            QuestionOption(id="b", label="11"),
            QuestionOption(id="c", label="12"),
            QuestionOption(id="d", label="13"),
        ],
        correct_answer="b",
        explanation="Start with 10, minus 3 leaves 7. Two pairs = 4 shells. 7 + 4 = 11!",
        hint="Remember that one pair equals 2 shells.",
        world_id="mystery-island",
    ),
    Question(
        id="gg-ver-01",
        category=QuestionCategory.verbal_reasoning,
        difficulty=Difficulty.advanced,
        prompt="All Zings are Zangs. Some Zangs are Zongs. Which statement MUST be true?",
        options=[
            QuestionOption(id="a", label="All Zings are Zongs"),
            QuestionOption(id="b", label="No Zings are Zongs"),
            QuestionOption(id="c", label="Every Zing belongs to the Zang group"),
            QuestionOption(id="d", label="All Zongs are Zings"),
        ],
        correct_answer="c",
        explanation="The first rule directly says all Zings are Zangs — we can't be sure how Zings overlap with Zongs.",
        hint="Look for the statement that is guaranteed by the rules without guessing.",
        world_id="genius-galaxy",
    ),
    Question(
        id="hf-cls-01",
        category=QuestionCategory.classification,
        difficulty=Difficulty.easy,
        prompt="Which group name fits: Triangle, Square, Circle, Star?",
        options=[
            QuestionOption(id="a", label="Colors"),
            QuestionOption(id="b", label="Shapes"),
            QuestionOption(id="c", label="Animals"),
            QuestionOption(id="d", label="Numbers"),
        ],
        correct_answer="b",
        explanation="Triangle, square, circle, and star are all 2D shapes!",
        hint="Ask yourself what you draw when you make a triangle or a star.",
        world_id="happy-forest",
    ),
    Question(
        id="hf-att-01",
        category=QuestionCategory.attention_tests,
        difficulty=Difficulty.easy,
        prompt="How many ⭐ stars appear in this row?",
        visual_prompt=["🌙", "⭐", "☁️", "⭐", "🌟", "⭐", "☁️"],
        options=[
            QuestionOption(id="a", label="2"),
            QuestionOption(id="b", label="3"),
            QuestionOption(id="c", label="4"),
            QuestionOption(id="d", label="5"),
        ],
        correct_answer="b",
        explanation="Scan slowly from left to right: there are 3 plain ⭐ stars (plus 1 glowing 🌟).",
        hint="Count only the matching yellow five-point ⭐ symbols.",
        world_id="happy-forest",
    ),
]


def generate_number_pattern_question(difficulty: Difficulty = Difficulty.easy, seed: int | None = None) -> Question:
    """Zero-cost deterministic template generator for arithmetic sequences."""
    rng = random.Random(seed)
    step_ranges = {
        Difficulty.easy: (2, 5),
        Difficulty.normal: (3, 9),
        Difficulty.medium: (6, 14),
        Difficulty.hard: (11, 23),
        Difficulty.advanced: (17, 35),
    }
    lo, hi = step_ranges.get(difficulty, (2, 5))
    start = rng.randint(1, 20)
    step = rng.randint(lo, hi)
    seq = [start + step * i for i in range(4)]
    answer = start + step * 4

    distractors = sorted({answer + step, max(0, answer - step), answer + 2, max(1, answer - 1)})
    choices = [answer]
    for d in distractors:
        if d != answer and len(choices) < 4:
            choices.append(d)
    rng.shuffle(choices)

    option_ids = ["a", "b", "c", "d"]
    options = [QuestionOption(id=option_ids[i], label=str(val)) for i, val in enumerate(choices)]
    correct_id = option_ids[choices.index(answer)]

    q = Question(
        id=f"tpl-num-{difficulty.value}-{start}-{step}",
        category=QuestionCategory.number_patterns,
        difficulty=difficulty,
        prompt="What number continues this stepping-stone sequence?",
        visual_prompt=[str(n) for n in seq] + ["?"],
        options=options,
        correct_answer=correct_id,
        explanation=f"Each step adds {step}. So {seq[-1]} + {step} = {answer}!",
        hint=f"Find the difference between {seq[0]} and {seq[1]}.",
        world_id="happy-forest" if difficulty in (Difficulty.easy, Difficulty.normal) else "space-adventure",
        source="template",
    )
    assert validate_question(q).valid, "Generated template question must pass validation."
    return q


def get_all_questions() -> list[Question]:
    return list(AUTHORED_QUESTIONS)


def find_question_by_id(question_id: str) -> Question | None:
    for q in AUTHORED_QUESTIONS:
        if q.id == question_id:
            return q
    if question_id.startswith("tpl-num-"):
        parts = question_id.split("-")
        if len(parts) == 5:
            diff_str, start_str, step_str = parts[2], parts[3], parts[4]
            try:
                difficulty = Difficulty(diff_str)
                start, step = int(start_str), int(step_str)
                # Rebuild deterministically? Return matched template metadata
                return _rebuild_number_template(question_id, difficulty, start, step)
            except ValueError:
                return None
    return None


def _rebuild_number_template(qid: str, difficulty: Difficulty, start: int, step: int) -> Question:
    seq = [start + step * i for i in range(4)]
    answer = start + step * 4
    choices = sorted({answer, answer + step, max(0, answer - step), answer + 2})[:4]
    if answer not in choices:
        choices[0] = answer
    option_ids = ["a", "b", "c", "d"]
    options = [QuestionOption(id=option_ids[i], label=str(val)) for i, val in enumerate(choices)]
    return Question(
        id=qid,
        category=QuestionCategory.number_patterns,
        difficulty=difficulty,
        prompt="What number continues this stepping-stone sequence?",
        visual_prompt=[str(n) for n in seq] + ["?"],
        options=options,
        correct_answer=option_ids[choices.index(answer)],
        explanation=f"Each step adds {step}. So {seq[-1]} + {step} = {answer}!",
        hint=f"Find the difference between {seq[0]} and {seq[1]}.",
        source="template",
    )
