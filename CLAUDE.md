# JavaScript GraphQL API — Claude Code Guidelines

## Core Stack & Architecture
- **Runtime & Language:** Node.js 22+ with TypeScript (`strict: true`) or modern JavaScript GraphQL server (Apollo Server / GraphQL Yoga + `graphql`).
- **Layers:** `src/schema/` (SDL & resolvers), `src/services/` (business logic), `src/data/` (in-memory/SQLite store + seed data), `src/middleware/` or context builders, `tests/` (unit, resolver/schema integration, and seed data tests).
- **Seed Data:** Must ship deterministic initial sample data (`src/data/seed.ts` or `seed.js`) so queries, mutations, and tests run out of the box without external databases.

## Quality Gates (Mandatory Before Finishing)
Every change must pass all checks:
1. Format check / auto-fix (`npm run format:check` or Prettier)
2. Lint (`npm run lint` — ESLint)
3. Type-check (`npx tsc --noEmit`)
4. Tests (`npm test` — unit + GraphQL operation/integration tests + seed data verification)
5. Build (`npm run build`)

## Issue Execution Rules
- Implement strictly what the GitHub Issue asks for; keep changes focused and modular.
- Do not modify `.github/workflows/` unless explicitly requested by the issue.
- Always include/update automated tests and seed data when adding types, queries, mutations, or filters.
