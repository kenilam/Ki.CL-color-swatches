import { GraphQLError } from 'graphql';

/**
 * The service says what went wrong with a code and a reason, and the remote
 * shows the words from its own namespace, so no sentence is written here.
 */
function refusal(code: string, reason?: string, values: Record<string, unknown> = {}) {
  return new GraphQLError(reason ?? code, { extensions: { code, ...(reason ? { reason } : {}), ...values } });
}

export const BadUserInput = (reason: string, values?: Record<string, unknown>) => refusal('BAD_USER_INPUT', reason, values);
export const TooManyRequests = (reason: string) => refusal('TOO_MANY_REQUESTS', reason);
export const Unauthenticated = () => refusal('UNAUTHENTICATED');
