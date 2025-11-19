# Decksmith Agent

Decksmith Agent is a Next.js application that turns a presentation brief into a complete slide outline with titles, talking points, and speaker notes. Configure tone, pacing, and visual direction, then export the generated deck as Markdown for handoff into your slide tool of choice.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to access the agent UI.

## Features

- Guided brief intake covering topic, audience, tone, pacing, and must-cover points
- Autonomous generation of slide outline, including agenda, data callouts, summary, and CTA
- Animated agent workflow timeline so you can follow each stage of production
- Speaker notes and layout hints for every slide card
- One-click export to Markdown or copy to clipboard for rapid iteration elsewhere

## Tech Stack

- [Next.js 14](https://nextjs.org/)
- React 18 with the App Router
- TypeScript for strong typing

## Deployment

The project is optimized for Vercel. Build with `npm run build` and deploy via `vercel deploy`.
