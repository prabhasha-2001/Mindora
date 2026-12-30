from datetime import date
import json
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import (
    AchievementUnlock,
    CategoryPerformance,
    LevelProgress,
    PlayerProfile,
    QuestionAttempt,
)

router = APIRouter(prefix="/api/players", tags=["players"])


class PlayerCreateRequest(BaseModel):
    nickname: str = Field(default="Explorer", min_length=1, max_length=24)
    mascot_id: str = Field(default="fox", min_length=2, max_length=24)


class PlayerUpdateRequest(BaseModel):
    nickname: str | None = Field(default=None, min_length=1, max_length=24)
    mascot_id: str | None = Field(default=None, min_length=2, max_length=24)
    settings: dict[str, object] | None = None


class AttemptLogRequest(BaseModel):
    question_id: str = Field(..., min_length=2, max_length=64)
    category: str = Field(..., min_length=2, max_length=48)
    difficulty: str = Field(default="easy", min_length=2, max_length=24)
    correct: bool
    hints_used: int = Field(default=0, ge=0, le=5)
    response_time_ms: int = Field(default=0, ge=0)
    xp_awarded: int = Field(default=0, ge=0, le=500)
    coins_awarded: int = Field(default=0, ge=0, le=200)


class LevelCompleteRequest(BaseModel):
    stars: int = Field(..., ge=0, le=3)
    score: int = Field(default=0, ge=0, le=50000)


def _serialize_player(player: PlayerProfile) -> dict[str, object]:
    total_stars = sum(lvl.stars for lvl in player.levels)
    return {
        "id": player.id,
        "nickname": player.nickname,
        "mascot_id": player.mascot_id,
        "xp": player.xp,
        "level": (player.xp // 100) + 1,
        "coins": player.coins,
        "streak_days": player.streak_days,
        "total_stars": total_stars,
        "settings": json.loads(player.settings_json or "{}"),
        "completed_levels": [
            {"level_id": l.level_id, "stars": l.stars, "best_score": l.best_score}
            for l in player.levels
        ],
        "category_performance": [
            {
                "category": c.category,
                "attempts": c.attempts,
                "correct": c.correct,
                "accuracy": round((c.correct / c.attempts) * 100, 1) if c.attempts else 0.0,
                "hints_used": c.hints_used,
                "avg_time_ms": round(c.total_time_ms / c.attempts) if c.attempts else 0,
            }
            for c in player.categories
        ],
        "achievements": [a.achievement_id for a in player.achievements],
    }


def _grant_achievement(db: Session, player: PlayerProfile, ach_id: str) -> None:
    if any(a.achievement_id == ach_id for a in player.achievements):
        return
    db.add(AchievementUnlock(player_id=player.id, achievement_id=ach_id))


@router.post("", status_code=201)
def create_player(payload: PlayerCreateRequest, db: Session = Depends(get_db)) -> dict[str, object]:
    player = PlayerProfile(
        id=str(uuid.uuid4()),
        nickname=payload.nickname.strip(),
        mascot_id=payload.mascot_id.strip(),
    )
    db.add(player)
    db.commit()
    db.refresh(player)
    return _serialize_player(player)


@router.get("/{player_id}")
def get_player(player_id: str, db: Session = Depends(get_db)) -> dict[str, object]:
    player = db.get(PlayerProfile, player_id)
    if not player:
        raise HTTPException(status_code=404, detail="Player not found.")
    return _serialize_player(player)


@router.patch("/{player_id}")
def update_player(
    player_id: str,
    payload: PlayerUpdateRequest,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    player = db.get(PlayerProfile, player_id)
    if not player:
        raise HTTPException(status_code=404, detail="Player not found.")
    if payload.nickname is not None:
        player.nickname = payload.nickname.strip()
    if payload.mascot_id is not None:
        player.mascot_id = payload.mascot_id.strip()
    if payload.settings is not None:
        player.settings_json = json.dumps(payload.settings)
    db.commit()
    db.refresh(player)
    return _serialize_player(player)


@router.post("/{player_id}/attempt")
def record_attempt(
    player_id: str,
    payload: AttemptLogRequest,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    player = db.get(PlayerProfile, player_id)
    if not player:
        raise HTTPException(status_code=404, detail="Player not found.")

    db.add(
        QuestionAttempt(
            player_id=player.id,
            question_id=payload.question_id,
            category=payload.category,
            difficulty=payload.difficulty,
            correct=payload.correct,
            hints_used=payload.hints_used,
            response_time_ms=payload.response_time_ms,
        )
    )

    cat = (
        db.query(CategoryPerformance)
        .filter_by(player_id=player.id, category=payload.category)
        .first()
    )
    if not cat:
        cat = CategoryPerformance(player_id=player.id, category=payload.category, attempts=0, correct=0, hints_used=0, total_time_ms=0)
        db.add(cat)
    cat.attempts += 1
    cat.correct += 1 if payload.correct else 0
    cat.hints_used += payload.hints_used
    cat.total_time_ms += payload.response_time_ms

    player.xp += payload.xp_awarded
    player.coins += payload.coins_awarded
    today_iso = date.today().isoformat()
    if player.last_play_date != today_iso:
        player.streak_days = max(1, player.streak_days + 1)
        player.last_play_date = today_iso

    _grant_achievement(db, player, "first_puzzle")
    if player.xp >= 100:
        _grant_achievement(db, player, "xp_100")

    db.commit()
    db.refresh(player)
    return _serialize_player(player)


@router.post("/{player_id}/levels/{level_id}/complete")
def complete_level(
    player_id: str,
    level_id: str,
    payload: LevelCompleteRequest,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    player = db.get(PlayerProfile, player_id)
    if not player:
        raise HTTPException(status_code=404, detail="Player not found.")

    lvl = db.query(LevelProgress).filter_by(player_id=player.id, level_id=level_id).first()
    if not lvl:
        lvl = LevelProgress(player_id=player.id, level_id=level_id, stars=0, best_score=0, completed=True)
        db.add(lvl)
    if payload.stars > lvl.stars:
        player.coins += (payload.stars - lvl.stars) * 15
        lvl.stars = payload.stars
    lvl.best_score = max(lvl.best_score, payload.score)
    lvl.completed = True

    _grant_achievement(db, player, "first_level")
    if payload.stars == 3:
        _grant_achievement(db, player, "three_star_hero")

    db.commit()
    db.refresh(player)
    return _serialize_player(player)


@router.get("/{player_id}/export")
def export_player_data(player_id: str, db: Session = Depends(get_db)) -> dict[str, object]:
    player = db.get(PlayerProfile, player_id)
    if not player:
        raise HTTPException(status_code=404, detail="Player not found.")
    return {
        "schema_version": 1,
        "player": _serialize_player(player),
        "attempts_count": db.query(QuestionAttempt).filter_by(player_id=player.id).count(),
    }
