import { LEVELS } from "./levels.js";
import { $ } from "./dom.js";
import { getScore, session, state } from "./state.js";
import { getTotals } from "./scoring.js";
import { saveProgress } from "./storage.js";
import { renderHome, renderQuiz } from "./views/screens.js";

export function bindControls() {
    $("finish").addEventListener("click", () => {
        const { current } = session;
        const s = state[current];
        s.done = true;
        const score = getScore(current);
        s.best = Math.max(s.best ?? 0, score);
        s.bestPoints = Math.max(s.bestPoints ?? 0, getTotals(current, true).total);
        s.locked = s.answers.map((a, k) => a === LEVELS[current].questions[k].answer);

        if (score === 10 && current + 1 < LEVELS.length) {
            state[current + 1].unlocked = true;
        }
        saveProgress();

        renderQuiz();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Retry: solved questions keep their frozen timer (same points); the rest restart
    $("retry").addEventListener("click", () => {
        const s = state[session.current];
        s.answers = s.answers.map((a, k) => (s.locked[k] ? a : null));
        s.remaining = s.remaining.map((t, k) => (s.locked[k] ? t : null));
        s.expired = s.expired.map((e, k) => (s.locked[k] ? e : false));
        s.changes = s.changes.map((c, k) => (s.locked[k] ? c : 0));
        s.done = false;
        renderQuiz();
    });

    $("next").addEventListener("click", () => {
        if (getScore(session.current) === 10 && session.current + 1 < LEVELS.length) {
            session.current += 1;
            renderQuiz();
            window.scrollTo({ top: 0 });
        }
    });

    $("back").addEventListener("click", renderHome);
}