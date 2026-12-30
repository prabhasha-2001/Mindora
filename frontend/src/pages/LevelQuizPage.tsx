import { useEffect, useState } from 'react';
import { CelebrationBurst } from '../components/CelebrationBurst';
import { Mascot } from '../components/Mascot';
import { useGameShell } from '../context/GameShellContext';
import type { MascotMood } from '../data/gameMeta';
import {
  PLAYABLE_LEVELS,
  calculateStars,
  type AnswerResult,
  type PlayQuestion,
} from '../data/localQuestionBank';
import { fetchHint, loadQuestionsForIds, submitAnswer } from '../services/gameApi';
import { playSfx } from '../utils/sound';

export function LevelQuizPage() {
  const {
    activeLevelId,
    mascotId,
    settings,
    apiStatus,
    setRoute,
    startLevel,
    recordAnswer,
    completeLevel,
  } = useGameShell();

  const level = PLAYABLE_LEVELS.find((l) => l.id === activeLevelId) ?? PLAYABLE_LEVELS[0];
  const [questions, setQuestions] = useState<PlayQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState(1);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintText, setHintText] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AnswerResult | null>(null);
  const [mood, setMood] = useState<MascotMood>('curious');
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [totalXp, setTotalXp] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [done, setDone] = useState(false);
  const [questionStart, setQuestionStart] = useState(() => Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setDone(false);
    setIndex(0);
    setAttempt(1);
    setHintsUsed(0);
    setHintText(null);
    setFeedback(null);
    setMood('curious');
    setFirstTryCorrect(0);
    setTotalScore(0);
    setTotalXp(0);
    setTotalCoins(0);
    setQuestionStart(Date.now());
    setElapsedSec(0);

    let active = true;
    loadQuestionsForIds(level.questionIds, apiStatus === 'online').then((qs) => {
      if (active) setQuestions(qs);
    });
    return () => {
      active = false;
    };
  }, [level.id, level.questionIds, apiStatus]);

  useEffect(() => {
    if (!settings.timerEnabled || done || feedback?.correct) return;
    const id = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - questionStart) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, [settings.timerEnabled, done, feedback, questionStart]);

  const current = questions[index];

  const handleHint = async () => {
    if (!current) return;
    playSfx('tap', settings.soundEnabled, settings.sfxVolume);
    const nextStep = Math.min(3, hintsUsed + 1);
    const clue = await fetchHint(current.id, nextStep, apiStatus === 'online');
    setHintsUsed(nextStep);
    setHintText(clue);
    setMood('curious');
  };

  const handleAnswer = async (optionId: string) => {
    if (!current || (feedback && (feedback.correct || !feedback.allow_retry))) return;
    const timeMs = Date.now() - questionStart;
    const result = await submitAnswer(
      {
        question_id: current.id,
        selected_answer: optionId,
        attempt,
        hints_used: hintsUsed,
        response_time_ms: timeMs,
      },
      apiStatus === 'online'
    );

    setFeedback(result);
    if (result.correct) {
      playSfx('correct', settings.soundEnabled, settings.sfxVolume);
      setMood('happy');
      if (attempt === 1) setFirstTryCorrect((c) => c + 1);
      setTotalScore((s) => s + result.score_awarded);
      setTotalXp((x) => x + result.xp_awarded);
      setTotalCoins((c) => c + result.coins_awarded);
      recordAnswer(current.category, true, result.xp_awarded, result.coins_awarded, hintsUsed, timeMs);
    } else if (result.allow_retry) {
      playSfx('encourage', settings.soundEnabled, settings.sfxVolume);
      setMood('encourage');
      setAttempt((a) => a + 1);
      if (result.hint) setHintText(result.hint);
    } else {
      playSfx('encourage', settings.soundEnabled, settings.sfxVolume);
      setMood('encourage');
      setTotalXp((x) => x + result.xp_awarded);
      recordAnswer(current.category, false, result.xp_awarded, 0, hintsUsed, timeMs);
    }
  };

  const handleNext = () => {
    playSfx('tap', settings.soundEnabled, settings.sfxVolume);
    if (index + 1 >= questions.length) {
      const stars = calculateStars(firstTryCorrect, questions.length);
      completeLevel(level.id, Math.max(1, stars));
      playSfx('levelComplete', settings.soundEnabled, settings.sfxVolume);
      setMood('celebrate');
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setAttempt(1);
    setHintsUsed(0);
    setHintText(null);
    setFeedback(null);
    setMood('curious');
    setQuestionStart(Date.now());
    setElapsedSec(0);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done || !current) return;
      if (feedback && (feedback.correct || !feedback.allow_retry)) {
        if (e.key === 'Enter') handleNext();
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= current.options.length) {
        handleAnswer(current.options[num - 1].id);
      } else if (e.key.toLowerCase() === 'h') {
        handleHint();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (questions.length === 0) {
    return (
      <section className="panel-card loading-scene" role="status">
        <Mascot id={mascotId} mood="curious" size={110} />
        <h2>Preparing {level.title}...</h2>
      </section>
    );
  }

  if (done) {
    const earnedStars = Math.max(1, calculateStars(firstTryCorrect, questions.length));
    const currentIdx = PLAYABLE_LEVELS.findIndex((l) => l.id === level.id);
    const nextLevel = PLAYABLE_LEVELS[currentIdx + 1];

    return (
      <section className="panel-card complete-card" aria-label="Level complete">
        <CelebrationBurst active />
        <Mascot id={mascotId} mood="celebrate" size={156} />
        <h1>🎉 Level Complete!</h1>
        <p className="complete-subtitle">{level.title}</p>
        <div className="star-row" aria-label={`Earned ${earnedStars} out of 3 stars`}>
          {[1, 2, 3].map((s) => (
            <span key={s} className={`big-star ${s <= earnedStars ? 'is-earned' : ''}`}>
              {s <= earnedStars ? '⭐' : '☆'}
            </span>
          ))}
        </div>
        <div className="complete-rewards">
          <span>🏆 Score: {totalScore}</span>
          <span>✨ +{totalXp} XP</span>
          <span>🪙 +{totalCoins} Coins</span>
        </div>
        <div className="hero-actions" style={{ justifyContent: 'center' }}>
          {nextLevel && (
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => startLevel(nextLevel.id)}
            >
              Next Level →
            </button>
          )}
          <button
            type="button"
            className="btn btn-soft"
            style={{ width: 'auto' }}
            onClick={() => setRoute('worlds')}
          >
            Back to Worlds
          </button>
        </div>
      </section>
    );
  }

  const resolved = Boolean(feedback && (feedback.correct || !feedback.allow_retry));
  const pct = Math.round(((index + (resolved ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="page-stack">
      <div className="play-topbar">
        <button
          type="button"
          className="btn btn-soft"
          style={{ width: 'auto' }}
          onClick={() => setRoute('worlds')}
        >
          ← Worlds
        </button>
        <span className="hero-chip" style={{ margin: 0 }}>
          {level.title} · Q{index + 1}/{questions.length}
        </span>
        {settings.timerEnabled && <span className="timer-pill">⏱ {elapsedSec}s</span>}
      </div>

      <div className="progress-track" aria-label={`Level progress ${pct}%`}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <section className="panel-card quiz-card">
        <div className="quiz-header">
          <Mascot id={mascotId} mood={mood} size={104} />
          <div className="quiz-prompt-box">
            <span className="quiz-cat-badge">
              {current.category.replace(/_/g, ' ')} · {current.difficulty}
            </span>
            <h1 className="quiz-prompt">{current.prompt}</h1>
          </div>
        </div>

        {current.visual_prompt.length > 0 && (
          <div className="visual-strip" aria-label="Puzzle pattern clues">
            {current.visual_prompt.map((item, idx) => (
              <span key={`${item}-${idx}`} className={`visual-tile ${item === '?' ? 'is-mystery' : ''}`}>
                {item}
              </span>
            ))}
          </div>
        )}

        <div className="options-grid" role="group" aria-label="Answer options">
          {current.options.map((opt, idx) => {
            const isCorrectOpt = resolved && feedback?.correct_answer === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={resolved}
                className={`option-card ${isCorrectOpt ? 'is-correct' : ''}`}
                onClick={() => handleAnswer(opt.id)}
              >
                <span className="option-key" aria-hidden="true">{idx + 1}</span>
                {opt.visual && <span className="option-visual" aria-hidden="true">{opt.visual}</span>}
                <span className="option-label">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {hintText && (
          <div className="hint-box" role="status">
            <strong>💡 Clue:</strong> {hintText}
          </div>
        )}

        {feedback && (
          <div className={`feedback-box ${feedback.correct ? 'is-good' : 'is-encourage'}`} role="status">
            <strong>{feedback.encouragement}</strong>
            {feedback.explanation && <p>{feedback.explanation}</p>}
          </div>
        )}

        <div className="quiz-footer">
          {!resolved ? (
            <button type="button" className="btn btn-soft" style={{ width: 'auto' }} onClick={handleHint}>
              💡 Need a Clue? (H)
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-lg" onClick={handleNext}>
              {index + 1 >= questions.length ? 'Finish Level 🎉' : 'Next Puzzle →'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
