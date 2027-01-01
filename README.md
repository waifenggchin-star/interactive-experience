# interactive-experience

An immersive interactive web experience featuring animations, surprises and playful moments.

A premium, self-contained interactive web experience — a seven-level journey of mini-games, interactive storytelling and a cinematic finale.

## The Experience

| Level | Feature |
|---|---|
| 01 — The Beginning | Cinematic title intro + animated envelope opening |
| 02 — Make a Wish | Interactive cake, personal wish-writing flow, night-sky wish animation |
| 03 — Mystery Gifts | Three interactive gift boxes with unique reveals |
| 04 — Lucky Moments | Spinning wheel + scratch-to-reveal card |
| 05 — Star Adventure | Hidden stars + timed star-catching mini-game |
| 06 — Awards | Interactive award ceremony |
| 07 — Grand Finale | Cinematic fireworks simulation with layered typography reveal |

## Features

- **Sequential level unlocking** — levels unlock one at a time; completed levels can be replayed
- **Progress persistence** — progress and user input are saved in `localStorage` (private, on-device only)
- **Realistic fireworks** — canvas particle simulation with rockets, trails, gravity, drag and five distinct shell types
- **Interactive wish system** — written wishes animate into a starry sky; stored locally, never transmitted
- **Premium art direction** — ivory / champagne / dusty rose / deep lavender palette, editorial serif typography, film grain, glassmorphism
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
- `style.css` — styling & animations
- `script.js` — interactions, progression, wish system, fireworks engine, sound

## Privacy

Everything runs client-side. User input and progress are stored only in the visitor's browser `localStorage`. No data is collected or transmitted.
