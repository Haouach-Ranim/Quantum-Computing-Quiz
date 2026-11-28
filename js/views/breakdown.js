import { SCORING } from "../config.js";
import { $ } from "../dom.js";
import { getScore } from "../state.js";
import { getTotals } from "../scoring.js";

function ensureBreakdown() {
    let el = $("breakdown");
    if (!el) {
        el = document.createElement("dl");
        el.id = "breakdown";
        $("score").insertAdjacentElement("afterend", el);
    }
    return el;
}

export function renderBreakdown(l) {
    const t = getTotals(l, true);
    const lines = [
        ["Correct answers", getScore(l) + " / 10"],
        ["Points before penalties", String(getScore(l) * SCORING.base)],
        ["Time penalty", "−" + t.timeLoss],
        ["Answer changes", "−" + t.changeLoss],
        ["Time-out penalty", "−" + t.timeouts],
        ["Total", t.total + " pts"]
    ];
    const box = ensureBreakdown();
    box.replaceChildren();
    lines.forEach(([label, value]) => {
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        box.append(dt, dd);
    });
}