/* global LEVELS */
import { MAX_POINTS, TIME_LIMITS } from "../config.js";
import { $, grid, home, quiz } from "../dom.js";
import { getFeedback, getScore, session, state } from "../state.js";
import { getTotals } from "../scoring.js";
import { renderBreakdown } from "./breakdown.js";
import { makeCard } from "./card.js";
import { updateStatus } from "./status.js";
import { LEVELS } from "../levels.js";

export function renderHome() {
    const box = $("levels");
    box.innerHTML = "";
    LEVELS.forEach((level, i) => {
        const s = state[i];
        const b = document.createElement("button");
        b.type = "button";
        b.className = "level";
        b.disabled = !s.unlocked;
        const pts = s.bestPoints !== null ? " · " + s.bestPoints + " pts" : "";
        const status = !s.unlocked
            ? "Level locked"
            : s.best === 10
                ? "Completed (10/10) ✓" + pts
                : s.best !== null
                    ? "Best score: " + s.best + "/10 (Needs 10/10)" + pts
                    : "Ready to play";
        b.innerHTML = "<strong>" + level.name + "</strong>" + level.description +
            "<br>" + TIME_LIMITS[i] + "s per question<br>" + status;
        b.addEventListener("click", () => openLevel(i));
        box.appendChild(b);
    });
    home.hidden = false;
    quiz.hidden = true;
}

export function openLevel(i) {
    session.current = i;
    home.hidden = true;
    quiz.hidden = false;
    renderQuiz();
}

export function renderQuiz() {
    const { current } = session;
    const level = LEVELS[current];
    const s = state[current];

    $("level-title").textContent = "Level: " + level.name;

    $("result").hidden = !s.done;
    if (s.done) {
        const score = getScore(current);
        const totals = getTotals(current, true);
        $("score").textContent = totals.total + " / " + MAX_POINTS + " pts";
        renderBreakdown(current);
        $("feedback").textContent = getFeedback(score);
        $("retry").hidden = score === 10;
        $("next").hidden = score !== 10 || current === LEVELS.length - 1;
    }

    updateStatus();

    grid.innerHTML = "";
    level.questions.forEach((question, i) => grid.appendChild(makeCard(question, i)));
}