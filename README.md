# Real-Time Feedback Portal Backend

Production-ready backend for a feedback portal with:

- Firebase Authentication token verification
- Real-time rating updates over Socket.IO
- Multi-target feedback collection
- One submission per user per target, with updates
- SQLite persistence with automatic schema creation
- Fastify REST API with validation

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your Firebase Admin credentials.

3. Start the server:

```bash
npm run dev
```

The SQLite database file is created automatically from `DATABASE_URL`.
The production entry point after build is `dist/src/server.js`.

4. Seed a few demo targets if you want quick frontend data:

```bash
npm run seed:demo
```

## API

- `GET /health`
- `GET /v1/targets`
- `POST /v1/targets` (admin only)
- `GET /v1/targets/:slug/summary`
- `GET /v1/targets/:slug/feedback`
- `POST /v1/feedback` (Firebase bearer token required)

## Socket Events

- Client emits `join-target` with a target slug
- Client emits `leave-target` with a target slug
- Server emits `summary.updated`
- Server emits `target.summary.updated`
