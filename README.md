<div align="center">
  <img src="assets/radar-logo-static.svg" width="96" height="96" alt="radar. static logo" />
  <h1>radar.</h1>
  <p><strong>We removed all the noise from the entire internet.</strong></p>
  <p>3D planetary intelligence &amp; anti-noise opportunity dashboard built with Three.js, verified RSS/API registries, and Exa search.</p>
  <p><a href="https://radar-earth-v6.vercel.app/">Live Demo (radar-earth-v6.vercel.app)</a></p>
</div>

## What it does

- **3D Orbital Interface:** Interactive Three.js Earth globe mapping 7 live intelligence sectors (`News`, `AI & Tech`, `Startups`, `Research`, `Opportunities`, `College`, `Kazakhstan`).
- **Full-Screen Intelligence Sheet:** Clicking any sector opens a full-screen spreadsheet-style dashboard with live search, status filters (`OPEN / LIVE`, `FUNDED`, `CONFIRMED`), key metrics, and direct source links.
- **30 Verified Primary Sources:** Direct registry (`docs/implementation/sources.json`) spanning OpenAI, Anthropic, Google DeepMind, NVIDIA, SemiAnalysis, arXiv, Hacker News, Habr, TechCrunch, Crunchbase, Devpost, MLH, 1517 Fund, YC, Astana Hub, and Digital Business KZ.

## Stack

- Vanilla ES Modules + Three.js (`scene.js`, `interaction.js`, `scroller.js`)
- Web Audio API procedural sound (`audio.js`, always-on)
- Exa Search + Vercel static production deployment

## Local Run

```bash
npx serve .
```
