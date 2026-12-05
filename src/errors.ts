import { GraphQLError } from 'graphql';

export type ErrorCode = 'BAD_USER_INPUT' | 'NOT_FOUND';

/** Builds a structured GraphQL error with a stable machine-readable code. */
export function graphQLError(message: string, code: ErrorCode): GraphQLError {
  return new GraphQLError(message, {
    extensions: { code },
  });
}

export function badUserInput(message: string): GraphQLError {
  return graphQLError(message, 'BAD_USER_INPUT');
}

export function notFound(message: string): GraphQLError {
  return graphQLError(message, 'NOT_FOUND');
}
