import { GraphQLError, type GraphQLErrorExtensions } from 'graphql';

// A code and a reason; the remote puts them into words.
const refusal = (extensions: GraphQLErrorExtensions) =>
  new GraphQLError(String(extensions.reason ?? extensions.code), { extensions });

export const BadUserInput = (extensions: GraphQLErrorExtensions) => refusal({ ...extensions, code: 'BAD_USER_INPUT' });
export const TooManyRequests = (extensions: GraphQLErrorExtensions) => refusal({ ...extensions, code: 'TOO_MANY_REQUESTS' });
export const Unauthenticated = () => refusal({ code: 'UNAUTHENTICATED' });
