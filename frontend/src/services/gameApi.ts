import { env } from '../config/env';
import {
  evaluateLocalAnswer,
  getLocalQuestion,
  type AnswerResult,
  type PlayQuestion,
} from '../data/localQuestionBank';

async function fetchWithTimeout(url: string, init?: RequestInit, timeoutMs = 3500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function loadQuestionsForIds(ids: string[], preferRemote: boolean): Promise<PlayQuestion[]> {
  if (preferRemote && env.apiBaseUrl) {
    try {
      const res = await fetchWithTimeout(`${env.apiBaseUrl}/api/questions?limit=50`);
      if (res.ok) {
        const all = (await res.json()) as PlayQuestion[];
        const picked = ids
          .map((id) => all.find((q) => q.id === id))
          .filter((q): q is PlayQuestion => Boolean(q));
        if (picked.length === ids.length) return picked;
      }
    } catch {
      // Fall back gracefully to built-in local question bank
    }
  }

  return ids
    .map((id) => getLocalQuestion(id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));
}

export async function submitAnswer(
  payload: {
    question_id: string;
    selected_answer: string;
    attempt: number;
    hints_used: number;
    response_time_ms?: number;
  },
  preferRemote: boolean
): Promise<AnswerResult> {
  if (preferRemote && env.apiBaseUrl) {
    try {
      const res = await fetchWithTimeout(`${env.apiBaseUrl}/api/questions/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        return (await res.json()) as AnswerResult;
      }
    } catch {
      // Deterministic local fallback keeps gameplay seamless
    }
  }

  return evaluateLocalAnswer(
    payload.question_id,
    payload.selected_answer,
    payload.attempt,
    payload.hints_used
  );
}

export async function fetchHint(
  questionId: string,
  step: number,
  preferRemote: boolean
): Promise<string> {
  if (preferRemote && env.apiBaseUrl) {
    try {
      const res = await fetchWithTimeout(`${env.apiBaseUrl}/api/questions/hint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question_id: questionId, step }),
      });
      if (res.ok) {
        const data = (await res.json()) as { hint: string };
        return data.hint;
      }
    } catch {
      // Local fallback hint
    }
  }
  const q = getLocalQuestion(questionId);
  if (!q) return 'Take a calm look at each clue — you can do this!';
  if (step >= 2) {
    const wrong = q.options.find((o) => o.id !== q.correct_answer);
    return wrong ? `${q.hint} (Tip: "${wrong.label}" is not the right fit.)` : q.hint;
  }
  return q.hint;
}
