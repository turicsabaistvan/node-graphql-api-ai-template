import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { typeDefs } from '../dist/schema/typeDefs.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const siteDir = path.join(projectRoot, 'site');
const trimmedSchema = typeDefs.trim();

await rm(siteDir, { recursive: true, force: true });
await mkdir(siteDir, { recursive: true });

await writeFile(path.join(siteDir, 'schema.graphql'), `${trimmedSchema}\n`, 'utf8');

const escapedSchema = trimmedSchema
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Habit &amp; Workout Tracker GraphQL API</title>
    <style>
      :root {
        color-scheme: light dark;
        --accent: #2f6f4e;
        --surface: #f6f8f6;
        --border: #d6ddd8;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
        line-height: 1.6;
        color: #1d2622;
        background: var(--surface);
      }
      main { max-width: 960px; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
      h1 { margin: 0 0 0.25rem; font-size: clamp(1.75rem, 4vw, 2.5rem); }
      h2 { margin-top: 2rem; border-bottom: 1px solid var(--border); padding-bottom: 0.35rem; }
      .tagline { color: #51605a; margin-top: 0; }
      .badge {
        display: inline-block;
        background: var(--accent);
        color: #fff;
        border-radius: 999px;
        padding: 0.15rem 0.65rem;
        font-size: 0.8rem;
        font-weight: 600;
        letter-spacing: 0.02em;
      }
      code, pre { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
      pre {
        background: #101915;
        color: #e6f1ea;
        padding: 1rem;
        border-radius: 8px;
        overflow-x: auto;
        font-size: 0.85rem;
      }
      .grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
      .card { background: #fff; border: 1px solid var(--border); border-radius: 10px; padding: 1rem; }
      .card h3 { margin-top: 0; margin-bottom: 0.35rem; }
      a { color: var(--accent); }
    </style>
  </head>
  <body>
    <main>
      <span class="badge">GraphQL API</span>
      <h1>Habit &amp; Workout Tracker</h1>
      <p class="tagline">
        TypeScript GraphQL API with deterministic seed data, validation, and structured errors.
        Endpoint: <code>POST /graphql</code> (GraphiQL enabled).
      </p>

      <h2>Queries</h2>
      <div class="grid">
        <div class="card">
          <h3>Habits</h3>
          <pre>query {
  habits(activeOnly: true) {
    id
    title
    targetPerDay
    unit
    isActive
  }
}</pre>
        </div>
        <div class="card">
          <h3>Habit logs</h3>
          <pre>query {
  habitLogs(from: "2024-01-01", to: "2024-01-03") {
    id
    date
    amount
    habit { title }
  }
}</pre>
        </div>
        <div class="card">
          <h3>Workouts</h3>
          <pre>query {
  workouts(type: RUNNING, limit: 2, offset: 0) {
    id
    date
    type
    durationMinutes
    calories
  }
}</pre>
        </div>
        <div class="card">
          <h3>Daily summary</h3>
          <pre>query {
  dailySummary(date: "2024-01-02") {
    date
    completedHabitCount
    totalHabitCount
    totalWorkoutMinutes
    totalCalories
  }
}</pre>
        </div>
      </div>

      <h2>Mutations</h2>
      <pre>mutation {
  createHabit(input: { title: "Stretch", targetPerDay: 10, unit: "minutes" }) {
    id
    title
    isActive
  }
}

mutation {
  logHabitProgress(
    input: { habitId: "habit-1", date: "2024-01-06", amount: 8, note: "All done" }
  ) {
    id
    date
    amount
  }
}

mutation {
  addWorkout(
    input: { date: "2024-01-06", type: STRENGTH, durationMinutes: 40, calories: 300 }
  ) {
    id
    type
    durationMinutes
  }
}

mutation {
  deleteWorkout(id: "workout-8") { id }
}</pre>

      <h2>Errors &amp; validation</h2>
      <p>
        Invalid input raises <code>BAD_USER_INPUT</code>; missing entities raise
        <code>NOT_FOUND</code>. Dates must be valid <code>YYYY-MM-DD</code> values.
        Titles and units must be non-empty; targets and durations must be positive;
        pagination and amounts must be non-negative.
      </p>

      <h2>Schema</h2>
      <p>The full SDL is available as <a href="./schema.graphql">schema.graphql</a>.</p>
      <pre>${escapedSchema}</pre>
    </main>
  </body>
</html>
`;

await writeFile(path.join(siteDir, 'index.html'), html, 'utf8');

console.log(`Generated static documentation in ${path.relative(projectRoot, siteDir)}/`);
