import { GraphQLError } from 'graphql';
import { expect } from 'vitest';

/** Asserts that a synchronous service call throws a coded GraphQL error. */
export function expectGraphQLError(operation: () => unknown, code: 'BAD_USER_INPUT' | 'NOT_FOUND') {
  try {
    operation();
  } catch (error) {
    expect(error).toBeInstanceOf(GraphQLError);

    if (error instanceof GraphQLError) {
      expect(error.extensions.code).toBe(code);
    }

    return;
  }

  throw new Error(`Expected a GraphQL error with code ${code}, but nothing was thrown.`);
}
