# Short: Don't answer the knock (doodles in 3D, Remotion)

Рендер на GitHub: вкладка **Actions → Render short → Run workflow** (по умолчанию 1080×1920, 60 к/с, 20 параллельных машин).
Пуш в `main` с правками в `src/` или `public/` запускает рендер сам; готовое видео — в **Releases** (и в артефакте **final-video**).

Локально: `npm ci`, затем `REMOTION_VFPS=15 npx remotion render src/index.ts Video out/preview.mp4 --scale=0.5`.
Шоты — `src/Video.tsx`, моменты — `src/timing.ts`; голос `public/voice.mp3` (ElevenLabs, Brian, ×1.05), субтитры `src/plan.json` (`node tools/plan.mjs`), музыка `node tools/music.mjs 46 tense`. Тайминги слов: `python3 tools/asr_sherpa.py public/voice.mp3 ~/asr/sherpa-onnx-zipformer-en-2023-06-26`.
Прошлый ролик (сон 7 дней): тексты, тайминги и Video.tsx в `script/sleep/`.
Прошлый ролик (Timmy): тексты, тайминги и Video.tsx в `script/timmy/`.
Прошлый ролик (самолёты): тексты и тайминги в `script/planes/`.
Прошлый ролик (GTA 6, 13 лет): тексты, тайминги и Video.tsx в `script/gta/`.
Прошлый ролик (цены на 99 центов): тексты, тайминги и Video.tsx в `script/prices/`.
Прошлый ролик (телефон ночью): тексты, тайминги и Video.tsx в `script/night/` (там же композиция Outro; в текущем ролике призыв подписаться уже внутри Video, workflow Render outro для него не нужен).
