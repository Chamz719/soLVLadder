// Solo practice. The browser gets the wording and a token; answers stay here
// until the problem is solved or given up.
import { randomBytes } from 'node:crypto';
import { TOPICS } from '../shared/topics.js';
import { pickProblem, parseAnswer, sameAnswer, showAnswer } from './problems.js';

const MAX_OPEN = 20000; // unanswered problems remembered at once; the oldest go first

export function createSolo(db) {
  const open = new Map(); // token -> problem

  return {
    next(userId, { topic, target, avoid }) {
      const goal = Number.isFinite(target) ? Math.min(3000, Math.max(100, target)) : 500;
      const problem = pickProblem({
        target: goal,
        topic: TOPICS.includes(topic) ? topic : undefined,
        avoid: Array.isArray(avoid) ? avoid.slice(0, 10) : [],
        bank: db.problemSources(userId ? [userId] : []),
      });
      if (userId) db.markSeen([userId], [problem]);
      const token = randomBytes(16).toString('hex');
      open.set(token, problem);
      if (open.size > MAX_OPEN) open.delete(open.keys().next().value);
      return { token, id: problem.id, topic: problem.topic, rating: problem.rating, text: problem.text };
    },
    /** Returns null if the token is unknown, for example after a restart. */
    check({ token, value, giveUp }) {
      const problem = open.get(token);
      if (!problem) return null;
      if (giveUp !== true) {
        const parsed = parseAnswer(value);
        if (!parsed) return { result: 'unreadable' };
        if (!sameAnswer(parsed, problem.answer)) return { result: 'wrong' };
      }
      open.delete(token);
      return { result: giveUp === true ? 'shown' : 'correct', answer: showAnswer(problem.answer), solution: problem.solution };
    },
  };
}
