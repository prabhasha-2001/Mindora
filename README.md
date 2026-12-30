# Mindora

**Mindora** is an AI-powered, cartoon adventure IQ and reasoning training game built for both children and adults. Explore magical worlds with adorable animal mascots, solve interactive visual and logic puzzles, and grow your reasoning skills at your own pace.

> **Note:** Mindora tracks reasoning skill progress, brain-training performance, and game achievements. It does not provide a scientifically validated clinical IQ score.

## Features (Planned & Progressive Milestones)

- Cute animated animal mascots and pastel magical world theme
- Touch, mouse, and keyboard friendly Phaser 3 gameplay
- 17 reasoning & puzzle categories with deterministic validation
- Progressive worlds (Happy Forest through Genius Galaxy) with stars, XP, and rewards
- Player profile, progress dashboard, and rule-based adaptive difficulty
- Optional LangGraph Agentic AI system (fully playable without any AI API key)
- Zero-cost deployment ready (Render Static Site + Render Free Web Service + Neon PostgreSQL)

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Phaser 3, Vitest
- **Backend:** Python, FastAPI, Pydantic, SQLAlchemy, Pytest
- **Database:** SQLite (local dev), Neon PostgreSQL (production)
- **AI (Optional):** LangGraph with deterministic Python fallback engine

## Quick Start (Local Development)

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Visit `http://localhost:5173` for the app and `http://localhost:8000/api/health` for the API health check.

## Testing

```powershell
# Frontend tests & build
cd frontend
npm test
npm run build

# Backend tests
cd backend
pytest
```

## License

MIT License (see project repository).
