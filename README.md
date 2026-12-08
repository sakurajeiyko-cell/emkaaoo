# Short: Timmy waited for GTA 6 (doodles in 3D, Remotion)

Рендер на GitHub: вкладка **Actions → Render short → Run workflow** (по умолчанию 1080×1920, 30 к/с, 20 параллельных машин).
Пуш в `main` с правками в `src/` или `public/` запускает рендер сам; готовое видео — в **Releases** (и в артефакте **final-video**).

Локально: `npm ci`, затем `REMOTION_VFPS=15 npx remotion render src/index.ts Video out/preview.mp4 --scale=0.5`.
Шоты — `src/Video.tsx`; голос `public/voice.mp3` (ElevenLabs, Brian, ×1.1), субтитры `src/plan.json` (`node tools/plan.mjs`), музыка `node tools/music.mjs 58 playful`.
Прошлый ролик (самолёты): тексты и тайминги в `script/planes/`.
