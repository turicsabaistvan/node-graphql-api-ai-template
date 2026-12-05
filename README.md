# Habit & Workout Tracker GraphQL API

A Node.js 22+ / TypeScript GraphQL API for tracking daily habits and workout sessions.
It uses GraphQL Yoga, an in-memory data store seeded with deterministic sample data, a
service layer with input validation, and structured `BAD_USER_INPUT` / `NOT_FOUND` errors.

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:4000/graphql> for GraphiQL. The API is ready to query with seed data —
no database or API keys are required.

```bash
npm run build
npm start
```

## Scripts

| Script                  | Purpose                                                    |
| ----------------------- | ---------------------------------------------------------- |
| `npm run dev`           | Start the API with TypeScript watch mode                   |
| `npm run start`         | Run the compiled server from `dist/`                       |
| `npm run format`        | Format the repository with Prettier                        |
| `npm run format:check`  | Verify formatting without writing                          |
| `npm run lint`          | Run ESLint                                                 |
| `npm run lint:fix`      | Run ESLint with autofix                                    |
| `npm run typecheck`     | Type-check with `tsc --noEmit`                             |
| `npm test`              | Run unit, seed, and GraphQL integration tests              |
| `npm run test:coverage` | Run tests with V8 coverage (HTML report in `coverage/`)    |
| `npm run build`         | Compile to `dist/` and generate the static site in `site/` |

`npm run build` writes `site/index.html` and `site/schema.graphql`, ready for GitHub Pages.
The CI workflow also copies the coverage report into `site/coverage/`.

## Docker

The multi-stage `Dockerfile` builds the API on `node:22-alpine`, installs production-only
dependencies, and runs as the non-root `node` user under `tini`.

```bash
docker build -t graphql-api .
docker run --rm -p 4000:4000 graphql-api
```

The image listens on `PORT` (default `4000`) and exposes a healthcheck against
`/graphql`. `.github/workflows/03-build-push-image.yml` publishes
`ghcr.io/<owner>/<repo>` when run manually from the Actions tab (`workflow_dispatch`);
it does not run on pushes.

## Deploy (Hetzner + Cloudflare)

`infra/` is a Terraform root module that provisions a Hetzner server running the image
behind Caddy (automatic HTTPS) and a Cloudflare `A` record. See
[`infra/README.md`](infra/README.md) for the required secrets and the state-handling
caveats.

Run `.github/workflows/04-hetzner-infra.yml` from the Actions tab with `action: apply`
or `action: destroy`. Defaults target `node-graphql-api.turicsaba.hu` and
`ghcr.io/<owner>/<repo>:latest`. Every apply deploys over SSH: Terraform installs Docker
if it is missing, pulls the image and restarts the containers (`terraform_data.deploy`,
triggered on each apply), so a new `:latest` image only needs a fresh workflow run.
Set `force_redeploy` to also replace the server itself.

```bash
cd infra
terraform init
cp terraform.tfvars.example terraform.tfvars   # fill in real values
terraform apply
```

## Schema overview

Queries:

- `habits(activeOnly: Boolean): [Habit!]!`
- `habitLogs(from: String, to: String, habitId: ID): [HabitLog!]!`
- `workouts(type: WorkoutType, limit: Int, offset: Int): [WorkoutSession!]!`
- `dailySummary(date: String!): DailySummary!`

Mutations:

- `createHabit(input: CreateHabitInput!): Habit!`
- `logHabitProgress(input: LogHabitProgressInput!): HabitLog!`
- `addWorkout(input: AddWorkoutInput!): WorkoutSession!`
- `deleteWorkout(id: ID!): WorkoutSession!`

Enums: `WorkoutType = RUNNING | CYCLING | STRENGTH | YOGA | SWIMMING | OTHER`.

### Example

```graphql
query {
  dailySummary(date: "2024-01-02") {
    date
    completedHabitCount
    totalHabitCount
    habitCompletionRate
    totalWorkoutMinutes
    totalCalories
    habits {
      amount
      targetPerDay
      completed
      habit {
        title
      }
    }
  }
}
```

```graphql
mutation {
  logHabitProgress(input: { habitId: "habit-1", date: "2024-01-06", amount: 8, note: "All done" }) {
    id
    date
    amount
    habit {
      title
    }
  }
}
```

## Deterministic seed data

The fixtures in `src/data/seed.ts` are fixed, so every process starts in the same state.

Habits:

| ID      | Title       | Target/day | Unit    | Active |
| ------- | ----------- | ---------: | ------- | ------ |
| habit-1 | Drink water |          8 | glasses | yes    |
| habit-2 | Read        |         30 | minutes | yes    |
| habit-3 | Meditate    |         10 | minutes | yes    |
| habit-4 | Journal     |          1 | entry   | no     |

Habit logs span `2024-01-01` through `2024-01-04`, and workout sessions span
`2024-01-01` through `2024-01-05`. `2024-01-03` intentionally contains two logs for
`habit-1` so the daily summary's per-habit summation is exercised.

## Business rules

- Titles, units, and ids must be non-empty strings (values are trimmed).
- `targetPerDay` and `durationMinutes` must be positive integers.
- `amount` must be non-negative; `calories` must be a non-negative integer.
- Dates must be real calendar dates in `YYYY-MM-DD` format.
- `limit` and `offset` must be non-negative; `from` must be on or before `to`.
- Unknown habit/workout ids raise errors with `extensions.code = "NOT_FOUND"`.
- Invalid input raises `extensions.code = "BAD_USER_INPUT"`.

## Project layout

```text
src/
  data/        types, deterministic seed fixtures, in-memory store
  schema/      SDL, resolvers, schema construction
  services/    validation-backed business logic
  errors.ts    structured GraphQL error helpers
  validation.ts date/string/number validators
  server.ts    GraphQL Yoga HTTP server
scripts/
  build-site.mjs  static GitHub Pages documentation generator
infra/
  *.tf         Hetzner + Cloudflare Terraform module
  cloud-init.yaml.tftpl  server bootstrap (Docker + Caddy + image pull)
tests/
  *.test.ts    unit, seed, and GraphQL operation/integration tests
```

## Quality gates

```bash
npm run format:check
npm run lint
npx tsc --noEmit
npm test
npm run build
```
