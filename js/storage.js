import { MAX_POINTS, STORAGE_KEY } from "./config.js";
import { state } from "./state.js";

export function saveProgress() {
    try {
        const data = state.map((s) => ({ unlocked: s.unlocked, best: s.best, bestPoints: s.bestPoints }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) { /* storage unavailable: the quiz still works */ }
}

export function loadProgress() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (!Array.isArray(data)) return;
        data.forEach((d, i) => {
            if (!state[i] || !d || typeof d !== "object") return;
            if (d.unlocked === true) state[i].unlocked = true;
            if (Number.isInteger(d.best) && d.best >= 0 && d.best <= 10) state[i].best = d.best;
            if (Number.isFinite(d.bestPoints) && d.bestPoints >= 0 && d.bestPoints <= MAX_POINTS) {
                state[i].bestPoints = d.bestPoints;
            }
        });
    } catch (e) { /* corrupted data: start fresh */ }
}