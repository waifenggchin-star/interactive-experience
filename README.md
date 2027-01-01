# interactive-experience

A premium interactive web experience featuring animations, mini-games and immersive storytelling.

A cinematic, self-contained digital experience — a seven-level journey of surprises, wishes, games and a fireworks finale.

## The Experience

| Level | Surprise |
|---|---|
| 01 — The Beginning | Cinematic title intro + animated gift envelope |
| 02 — Make a Wish | 3D-style birthday cake, personal wish-writing, night-sky wish animation, candle blow-out |
| 03 — Mystery Gifts | Three interactive gift boxes with unique reveals |
| 04 — Lucky Moments | Spinning wheel + scratch-to-reveal card |
| 05 — Star Adventure | Five hidden stars + 20-second star-catching game |
| 06 — Alysha's Awards | Interactive award ceremony |
| 07 — Grand Finale | Cinematic fireworks that fill the sky behind an ivory birthday letter |

## Features

- **Sequential level unlocking** — levels unlock one at a time; completed levels can be replayed
- **Progress persistence** — progress and the birthday wish are saved in `localStorage` (private, on-device only)
- **Realistic fireworks** — canvas particle simulation with rockets, trails, gravity, drag and five distinct shell types
- **Interactive wish system** — her wish floats up to the stars; stored locally, never sent anywhere
- **Premium art direction** — ivory / champagne / dusty rose / deep lavender palette, Cormorant Garamond + Outfit typography, film grain, glassmorphism
- **Sound design** — optional ambient music + interaction sound effects (muted by default)
- **Mobile-first** — touch-friendly, responsive, `prefers-reduced-motion` respected
- **Easter eggs** — hidden stars and secret messages to discover

## Run It

No build step required — it's a static site.

```bash
# any static server works, e.g.:
npx serve .
# or
python -m http.server 8000
```

Then open `http://localhost:8000` (or your server's address) in a browser.

## Files

- `index.html` — structure & content
- `style.css` — luxury editorial styling & animations
- `script.js` — interactions, progression, wish system, fireworks engine, sound

## Privacy

Everything runs client-side. The wish and progress are stored only in the visitor's browser `localStorage`. No data is collected or transmitted.
