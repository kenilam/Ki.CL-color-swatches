import { CombinedGraphQLErrors } from '@apollo/client';

// Hooks
import { useTranslation } from 'design/hooks';

const REASONS = [
  'busy',
  'color',
  'empty',
  'limit',
  'too_large',
  'too_soon',
  'type',
] as const;

type Reason = (typeof REASONS)[number];

const isReason = (reason: unknown): reason is Reason => {
  return REASONS.includes(reason as Reason);
};

const useRefusal = () => {
  const { t } = useTranslation('color-swatches');

  return (error: unknown): string => {
    const [first] = CombinedGraphQLErrors.is(error) ? error.errors : [];
    const { reason, size } = (first?.extensions ?? {}) as {
      reason?: unknown;
      size?: string;
    };

    return isReason(reason)
      ? t('error', { context: reason, size })
      : t('failure', { context: 'unavailable' });
  };
};

export { useRefusal };
