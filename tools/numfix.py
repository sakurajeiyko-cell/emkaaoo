# Сливает произнесённые числа в audio/words.json в тот вид, как они написаны в voice_display.txt (точное время субтитров-цифр).
#   python3 tools/numfix.py   (после asr_sherpa.py, до plan.mjs)
import json
R = [("NINETEEN EIGHTY FIVE", "1985"), ("A DOLLAR FIFTY", "$1.50"), ("DOLLAR FIFTY", "$1.50"), ("FOUR SIXTY", "$4.60"), ("TO DAY", "today"),
     ("TWO HUNDRED MILLION", "200 million"), ("THREE HUNDRED DOLLAR", "$300"), ("FORTY", "40"), ("KOSGO", "Costco"), ("COSCO", "Costco"), ("COSGO", "Costco")]
w = json.load(open("audio/words.json")); i = 0; out = []
while i < len(w):
    for a, b in R:
        a, b = a.split(), b.split()
        if [x["t"] for x in w[i:i + len(a)]] == a:
            src = w[i:i + len(a)]
            # последнее слово (million/days/…) сохраняет своё время, если оно есть в исходнике
            for k, t in enumerate(b):
                m = next((x for x in src if x["t"].lower() == t.lower()), src[min(k, len(a) - 1)])  # "DAY 20 $5,200" → DAY, TWENTY, FIVE
                out.append({"t": t, "s": m["s"], "e": src[-1]["e"]})
            i += len(a); break
    else: out.append(w[i]); i += 1
json.dump(out, open("audio/words.json", "w"), ensure_ascii=False, indent=1)
