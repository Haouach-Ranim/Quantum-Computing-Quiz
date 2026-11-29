import { LEVELS } from "./levels.js";
import { grid, quiz } from "./dom.js";
import { isSolved, session, state } from "./state.js";
import { makeCard } from "./views/card.js";
import { paintTimer, updateStatus } from "./views/status.js";

// One interval for the whole app. A question's clock runs from its first flip
// until it is answered CORRECTLY (a wrong answer does not stop it).
export function startClock() {
    setInterval(() => {
        if (quiz.hidden || document.hidden) return;
        const { current } = session;
        const s = state[current];
        if (s.done) return;

        let changed = false;
        s.remaining.forEach((t, i) => {
            if (t === null || s.expired[i] || isSolved(current, i)) return;
            s.remaining[i] = t - 1;
            if (s.remaining[i] <= 0) {
                s.remaining[i] = 0;
                s.expired[i] = true;
                grid.children[i].replaceWith(makeCard(LEVELS[current].questions[i], i));
                changed = true;
            } else {
                paintTimer(i);
            }
        });
        if (changed) updateStatus();
    }, 1000);
}