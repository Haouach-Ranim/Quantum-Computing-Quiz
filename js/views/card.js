import { LEVELS } from "../levels.js";
import { SCORING, TIME_LIMITS, VF_OPTIONS } from "../config.js";
import { $, grid } from "../dom.js";
import { isSolved, session, state } from "../state.js";
import { questionResult } from "../scoring.js";
import { paintEl, updateStatus } from "./status.js";

export function makeCard(question, i) {
    const { current } = session;
    const s = state[current];
    const chosen = s.answers[i];
    const isCorrect = chosen === question.answer;
    const expired = s.expired[i];
    const isVF = question.type === "vf";

    const card = document.createElement("div");
    card.className = "card";
    card.tabIndex = 0;

    if (s.done) {
        card.classList.add("done", isCorrect ? "ok" : "bad");
    } else if (s.locked[i]) {
        card.classList.add("ok", "locked");
    } else if (expired) {
        card.classList.add("expired");
    } else if (chosen !== null) {
        card.classList.add("answered", isCorrect ? "ok" : "bad");
    }

    let mark = "Tap to flip";
    if (s.done) {
        const r = questionResult(current, i);
        mark = expired
            ? "Time's up ✗ −" + r.timeout
            : isCorrect
                ? "Correct ✓ +" + r.points + " pts"
                : "Wrong ✗";
    }
    else if (s.locked[i]) mark = "Correct ✓";
    else if (expired) mark = "Time's up ✗";
    else if (chosen !== null) mark = isCorrect ? "Correct ✓" : "Not right ✗";

    card.innerHTML =
        '<div class="inner">' +
        '<div class="face front"><span class="big">' + (i + 1) + "</span><span>" + mark +
        '</span><span class="timer" data-timer="' + i + '"></span></div>' +
        '<div class="face back"><span class="timer" data-timer="' + i + '"></span>' +
        '<p class="q"></p><div class="opts"></div></div>' +
        "</div>";
    card.querySelector(".q").textContent = question.q;
    card.querySelectorAll(".timer").forEach((el) => paintEl(el, i));

    const kind = document.createElement("span");
    kind.className = "qtype";
    kind.textContent = isVF ? "True / False" : "Multiple choice";
    card.querySelector(".q").before(kind);

    const opts = card.querySelector(".opts");
    if (isVF) opts.classList.add("vf");

    (isVF ? VF_OPTIONS : question.options).forEach((text, oi) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "option";
        b.textContent = text;

        if (oi === chosen) b.classList.add(isCorrect ? "ok" : "bad");

        // Once finished, only the player's own answers are coloured:
        // the correct option of a timed-out question is not revealed.
        if (s.done || expired || s.locked[i] || isCorrect) {
            b.disabled = true;
        } else {
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                answer(i, oi);
            });
        }
        opts.appendChild(b);
    });

    if (chosen !== null && !s.done) {
        const fb = document.createElement("p");
        fb.className = "feedback " + (isCorrect ? "ok" : "bad");
        fb.textContent = isCorrect
            ? "✓ Correct!"
            : "✗ Not right. Try another answer (−" + SCORING.changePenalty + " pts per change).";
        card.querySelector(".back").appendChild(fb);
    }

    // The clock starts the first time the card is flipped
    const flip = () => {
        if (s.done || s.expired[i]) return;
        if (s.remaining[i] === null && s.answers[i] === null) {
            s.remaining[i] = TIME_LIMITS[current];
        }
        card.classList.toggle("flipped");
    };
    card.addEventListener("click", flip);
    card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && e.target === card) flip();
    });
    return card;
}

export function answer(i, oi) {
    const { current } = session;
    const s = state[current];
    const question = LEVELS[current].questions[i];
    if (s.expired[i] || s.locked[i] || isSolved(current, i)) return;

    if (s.answers[i] !== null && s.answers[i] !== oi) s.changes[i]++;
    s.answers[i] = oi;

    // Rebuild only this card and keep it flipped so the feedback shows at once
    const card = makeCard(question, i);
    card.classList.add("flipped");
    grid.children[i].replaceWith(card);
    card.focus();
    updateStatus();

    const sr = $("sr-feedback");
    if (sr) {
        sr.textContent = "Question " + (i + 1) + ": " +
            (oi === question.answer ? "correct." : "not right, try another answer.");
    }
}