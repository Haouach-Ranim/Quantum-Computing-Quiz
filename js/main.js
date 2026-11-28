import { startClock } from "./clock.js";
import { bindControls } from "./controls.js";
import { loadProgress } from "./storage.js";
import { renderHome } from "./views/screens.js";

bindControls();
loadProgress();
renderHome();
startClock();