import { LEVELS } from "./levels.js";
import { SCORING, TIME_LIMITS } from "./config.js";
import { state, isSolved } from "./state.js";

export function elapsedOf(l, i) {
    const r = state[l].remaining[i];
    return r === null ? 0 : TIME_LIMITS[l] - r;
}

export function worthAt(l, elapsed) {
    const ratio = Math.min(Math.max(elapsed, 0), TIME_LIMITS[l]) / TIME_LIMITS[l];
    return Math.round(SCORING.base * (1 - SCORING.maxTimeLoss * ratio));
}

export function questionResult(l, i) {
    const s = state[l];
    const r = { points: 0, timeLoss: 0, changeLoss: 0, timeout: 0 };
    if (s.expired[i]) {
        r.timeout = SCORING.timeoutPenalty;
        return r;
    }
    if (s.answers[i] === null) return r;

    const worth = worthAt(l, elapsedOf(l, i));
    r.timeLoss = SCORING.base - worth;
    r.changeLoss = Math.min(worth, s.changes[i] * SCORING.changePenalty);
    if (isSolved(l, i)) r.points = worth - r.changeLoss;
    return r;
}

export function getTotals(l, onlyCorrect) {
    let points = 0, timeLoss = 0, changeLoss = 0, timeouts = 0;
    LEVELS[l].questions.forEach((q, i) => {
        const r = questionResult(l, i);
        points += r.points;
        timeouts += r.timeout;
        if (!onlyCorrect || isSolved(l, i)) {
            timeLoss += r.timeLoss;
            changeLoss += r.changeLoss;
        }
    });
    return { points, timeLoss, changeLoss, timeouts, total: Math.max(0, points - timeouts) };
}