Run all quality gates in order:
1. Formatter check
2. Linter
3. Type-check (`npx tsc --noEmit`)
4. Unit and GraphQL integration tests (including seed data assertions)
5. Production build
Report any failures clearly and fix them.
