# Content Factory Agent

A Node.js service that generates multimedia content (images and videos) on-demand for social media campaigns.

## Features

- **Image generation** — Quote cards, promo graphics, feature highlights using Sharp + Canvas
- **Video generation** — Animated text over backgrounds with optional audio via FFmpeg
- **Multiple formats** — 9:16 (Reels/Stories), 1:1 (Feed), 16:9 (Landscape)
- **Configurable templates** — Colors, fonts, sizes defined in JSON
- **HTTP API** — Called on-demand by the Social Media Manager Agent or manually

## Prerequisites

- Node.js 18+
- FFmpeg installed (`apt install ffmpeg` or `brew install ffmpeg`)

## Quick Start

```bash
npm install
npm start
```

Server starts on port 3100 (configurable via `PORT` env var).

## API

### POST /generate

```json
{
  "type": "image",
  "text": "Your text here",
  "template": { "bgColor": "#1a1a2e", "textColor": "#ffffff", "fontSize": 64 },
  "format": "1:1",
  "assets": { "background": "./assets/backgrounds/gradient.png" }
}
```

For video, add `"type": "video"` and optionally `"duration": 15` and `"assets": { "audio": "./assets/audio/lofi.mp3" }`.

### Response

```json
{ "success": true, "path": "/absolute/path/to/output/abc123.png" }
```

## Templates

Predefined templates in `src/templates/defaults.json`:

| Template | Style |
|---|---|
| `quote-card` | Dark bg, red accent text |
| `promo-dark` | Black bg, white text |
| `feature-highlight` | Navy bg, light blue text |

## Asset Structure

```
assets/
├── backgrounds/
├── stickers/
├── audio/
├── clips/
└── fonts/
```

## Deployment

Run alongside the Social Media Manager Agent:

```bash
pm2 start src/index.js --name content-factory
```

## License

MIT
