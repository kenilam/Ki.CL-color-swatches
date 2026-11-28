import { GraphQLError } from 'graphql';

// A code and a reason; the remote puts them into words.
function refusal(code: string, reason?: string, values: Record<string, unknown> = {}) {
  return new GraphQLError(reason ?? code, { extensions: { code, ...(reason ? { reason } : {}), ...values } });
}

export const BadUserInput = (reason: string, values?: Record<string, unknown>) => refusal('BAD_USER_INPUT', reason, values);
export const TooManyRequests = (reason: string) => refusal('TOO_MANY_REQUESTS', reason);
export const Unauthenticated = () => refusal('UNAUTHENTICATED');
