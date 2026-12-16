// src/plan.json + script/voice_display.txt → src/words.json: начало каждого слова по абзацам (сек голоса).
import fs from "node:fs";
const paras = fs.readFileSync("script/voice_display.txt", "utf8").trim().split(/\n\s*\n/).map((p) => p.trim().split(/\s+/).length);
const ws = JSON.parse(fs.readFileSync("src/plan.json", "utf8")).groups.flatMap((g) => g.words.map((w) => +(w.start / 30).toFixed(2)));
let i = 0; const out = paras.map((n) => ws.slice(i, (i += n)));
if (i !== ws.length) throw new Error(`слов в тексте ${i}, в плане ${ws.length}`);
fs.writeFileSync("src/words.json", JSON.stringify(out));
console.log(out.map((p) => p.join(" ")).join("\n"));
