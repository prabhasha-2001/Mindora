from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import PlayerProfile
from app.services.adaptive import CategoryInput, LearningReport, analyze_performance

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.post("/analyze", response_model=LearningReport)
def analyze_stateless(stats: list[CategoryInput]) -> LearningReport:
    return analyze_performance(stats)


@router.get("/{player_id}", response_model=LearningReport)
def get_player_analytics(player_id: str, db: Session = Depends(get_db)) -> LearningReport:
    player = db.get(PlayerProfile, player_id)
    if not player:
        raise HTTPException(status_code=404, detail="Player not found.")

    stats = [
        CategoryInput(
            category=c.category,
            attempts=c.attempts,
            correct=c.correct,
            hints_used=c.hints_used,
            avg_time_ms=round(c.total_time_ms / c.attempts) if c.attempts else 0,
        )
        for c in player.categories
    ]
    return analyze_performance(stats)
