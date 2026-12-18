# Сливает произнесённые числа в audio/words.json в тот вид, как они написаны в voice_display.txt (точное время субтитров-цифр).
#   python3 tools/numfix.py   (после asr_sherpa.py, до plan.mjs)
import json
R = [("DAY TWENTY FIVE THOUSAND TWO HUNDRED DOLLARS", "DAY 20 $5,200"), ("FIVE THOUSAND TWO HUNDRED DOLLARS", "$5,200"), ("A HUNDRED AND SIXTY SEVEN THOUSAND", "$167,000"), ("FIVE DOLLARS AND TWELVE CENTS", "$5.12"),
     ("FIVE POINT THREE MILLION DOLLARS", "$5.3 million"), ("ONE POINT THREE MILLION", "$1.3 million"), ("DAY TWENTY FIVE", "DAY 25"), ("DAY TWENTY EIGHT", "DAY 28"),
     ("DAY TWENTY", "DAY 20"), ("DAY THIRTY", "DAY 30"), ("DAY FIVE", "DAY 5"), ("DAY TEN", "DAY 10"), ("THIRTY DAYS", "30 DAYS"), ("FOUR MILLION", "4 MILLION"),
     ("SIXTEEN", "16"), ("TWO THIRDS", "Two-thirds"), ("FORTY TWO", "Forty-two"), ("BY US", "bias"), ("YOUR BODY", "your buddy")]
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
