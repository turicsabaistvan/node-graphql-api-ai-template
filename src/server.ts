import { createServer } from 'node:http';
import { createYoga } from 'graphql-yoga';
import { schema } from './schema/index.js';

const port = Number.parseInt(process.env.PORT ?? '4000', 10);

const yoga = createYoga({
  schema,
  graphiql: true,
  maskedErrors: false,
});

const server = createServer(yoga);

server.listen(port, () => {
  console.log(`Habit & Workout GraphQL API listening at http://localhost:${port}/graphql`);
});

function shutdown(): void {
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
