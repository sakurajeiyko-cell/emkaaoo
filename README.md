# Short: 13 people with a blue nose (common-knowledge puzzle) — doodles in 3D, Remotion

Порядок: пуш → превью (540×960, 30 к/с, ~10–15 мин) → правки → финал: **Actions → Render short → Run workflow** с fps=60, scale=1 (1080×1920, ~1 ч).
Пуш в `main` с правками в `src/` или `public/` запускает рендер сам; готовое видео — в **Releases** (и в артефакте **final-video**).

Локально: `npm ci`, затем `REMOTION_VFPS=15 npx remotion render src/index.ts Video out/preview.mp4 --scale=0.5`.
Прошлый ролик (лыжник Билл Кох): тексты, тайминги и Video.tsx в `script/ski/`.
Прошлый ролик (мороженое McDonald's): тексты, тайминги и Video.tsx в `script/icecream/`.
Шоты — `src/Video.tsx` (массив SHOTS: время начала и камера каждой склейки), улица с машинами — `src/town.tsx`, `src/street.tsx` (главная улица, автобус, телефонные будки), моменты — по словам голоса: `at(абзац, слово)` из `src/words.json` (`node tools/words.mjs` после `plan.mjs`); голос `public/voice.mp3` (ElevenLabs, Brian, ×1.1), субтитры `src/plan.json` (`node tools/plan.mjs`), музыка `node tools/music.mjs 63 playful`. Тайминги слов: `python3 tools/asr_sherpa.py public/voice.mp3 ~/asr/sherpa-onnx-zipformer-en-2023-06-26`, затем `python3 tools/numfix.py` (числа), `plan.mjs`, `words.mjs`.
Прошлый ролик (хот-дог Costco): тексты, тайминги и Video.tsx в `script/costco/`.
Прошлый ролик (цент против миллиона): тексты, тайминги и Video.tsx в `script/penny/`.
Прошлый ролик (средний попкорн): тексты, тайминги и Video.tsx в `script/popcorn/`.
Прошлый ролик (стук в дверь): тексты, тайминги и Video.tsx в `script/knock/`.
Прошлый ролик (сон 7 дней): тексты, тайминги и Video.tsx в `script/sleep/`.
Прошлый ролик (Timmy): тексты, тайминги и Video.tsx в `script/timmy/`.
Прошлый ролик (самолёты): тексты и тайминги в `script/planes/`.
Прошлый ролик (GTA 6, 13 лет): тексты, тайминги и Video.tsx в `script/gta/`.
Прошлый ролик (цены на 99 центов): тексты, тайминги и Video.tsx в `script/prices/`.
Прошлый ролик (телефон ночью): тексты, тайминги и Video.tsx в `script/night/` (там же композиция Outro; в текущем ролике призыв подписаться уже внутри Video, workflow Render outro для него не нужен).
