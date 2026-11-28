export const TIME_LIMITS = [10, 15, 20];
export const VF_OPTIONS = ["True", "False"]; // "vf": answer 0 = True, 1 = False

export const SCORING = {
    base: 100,
    maxTimeLoss: 0.5,
    changePenalty: 10,
    timeoutPenalty: 10
};
export const MAX_POINTS = SCORING.base * 10;

export const STORAGE_KEY = "quantum-quiz-progress";