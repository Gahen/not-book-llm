# not-book-llm

A Next.js-based document assistant that uses LLMs to answer questions about uploaded documents. Supports PDF, DOCX, and TXT files with SQLite storage and OpenRouter API integration.

## Prerequisites

- Node.js 18+
- npm or yarn

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and configure your API keys:
   ```bash
   cp .env.example .env
   ```

## Development

Run the development server:
```bash
npm run dev
```

The app starts at `http://localhost:3000`.

## Build

```bash
npm run build
npm start
```

## Testing

- Interactive tests (watch mode):
  ```bash
  npm test
  ```

- CI mode (non-interactive):
  ```bash
  npm run test:ci
  ```

- End-to-end tests:
  ```bash
  npm run test:e2e
  ```
