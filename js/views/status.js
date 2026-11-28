import { TIME_LIMITS } from "../config.js";
import { $, grid } from "../dom.js";
import { getScore, isSolved, session, state } from "../state.js";
import { getTotals, worthAt } from "../scoring.js";

export function timerLabel(i) {
    const { current } = session;
    const s = state[current];
    if (s.done || s.expired[i] || isSolved(current, i)) return "";
    const t = s.remaining[i] === null ? TIME_LIMITS[current] : s.remaining[i];
    const worth = worthAt(current, TIME_LIMITS[current] - t);
    return "⏱ " + t + "s · " + worth + " pts";
}

export function paintEl(el, i) {
    const s = state[session.current];
    el.textContent = timerLabel(i);
    el.classList.toggle("urgent", s.remaining[i] !== null && s.remaining[i] <= 5);
}

export function paintTimer(i) {
    grid.querySelectorAll('[data-timer="' + i + '"]').forEach((el) => paintEl(el, i));
}

export function updateStatus() {
    const { current } = session;
    const s = state[current];
    const solved = getScore(current);
    const missed = s.expired.filter(Boolean).length;
    const resolved = solved + missed;
    const t = getTotals(current, false);
    const lost = t.timeLoss + t.changeLoss + t.timeouts;

    const fill = $("progress-fill");
    if (fill) fill.style.width = (resolved / 10) * 100 + "%";

    $("progress").textContent = s.done
        ? "Finished"
        : "Solved " + solved + " / 10" +
          (missed ? " · Time's up: " + missed : "") +
          (lost ? " · Penalties: −" + lost : "");

    $("finish").hidden = s.done || resolved < 10;
}