import { LEVELS } from "./levels.js";

export const state = LEVELS.map(() => ({
    unlocked: false,
    answers: Array(10).fill(null),
    locked: Array(10).fill(false),
    remaining: Array(10).fill(null),   // null = timer not started
    expired: Array(10).fill(false),
    changes: Array(10).fill(0),
    done: false,
    best: null,
    bestPoints: null
}));
state[0].unlocked = true;

// `current` was a reassignable `let`; imported bindings can't be reassigned,
// so it lives on a shared object instead.
export const session = { current: 0 };

export const isSolved = (l, i) => state[l].answers[i] === LEVELS[l].questions[i].answer;
export const getScore = (l) => state[l].answers.filter((a, k) => isSolved(l, k)).length;

export function getFeedback(score) {
    if (score === 10) return "Quantum Master — flawless! Level completed!";
    if (score >= 7) return "Quantum Ace — almost there! Get 10/10 to unlock the next level.";
    if (score >= 4) return "Scholar in Progress — keep refining your answers.";
    return "Quantum Novice — review the basics and try again.";
}