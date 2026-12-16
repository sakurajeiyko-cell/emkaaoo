// Время слов: at(абзац, слово) — секунда голоса, когда звучит слово (src/words.json, node tools/words.mjs).
import W from "./words.json";
const A = W as number[][];
export const at = (p: number, w: number) => A[p][w];
export const END = A[A.length - 1][A[A.length - 1].length - 1] + 1.7;
