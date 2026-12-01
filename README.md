# Short: Why planes dim the lights (doodles in 3D, Remotion)

Рендер на GitHub: вкладка **Actions → Render short → Run workflow** (по умолчанию 1080×1920, 30 к/с, 20 параллельных машин).
Готовое видео — в артефакте **final-video** внизу страницы запуска. Пуш в `main` с правками в `src/` или `public/` запускает рендер сам.

Локально: `npm ci`, затем `REMOTION_VFPS=15 npx remotion render src/index.ts Video out/preview.mp4 --scale=0.5`.
Правки шотов — `src/Video.tsx`; голос `public/voice_en.wav`, субтитры `src/plan.json` (`node tools/plan.mjs`).
