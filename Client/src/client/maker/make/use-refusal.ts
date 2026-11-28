import { CombinedGraphQLErrors } from '@apollo/client';

// Hooks
import { useTranslation } from 'design/hooks';

const REASONS = ['busy', 'color', 'empty', 'limit', 'too_large', 'too_soon', 'type'] as const;

type Reason = (typeof REASONS)[number];

const isReason = (reason: unknown): reason is Reason => REASONS.includes(reason as Reason);

/** The service refuses with a reason code and its values; the words for it are this experiment's own. */
const useRefusal = () => {
  const { t } = useTranslation('color-swatches');

  return (error: unknown): string => {
    const [first] = CombinedGraphQLErrors.is(error) ? error.errors : [];
    const { reason, size } = (first?.extensions ?? {}) as { reason?: unknown; size?: string };

    return isReason(reason) ? t('error', { context: reason, size }) : t('failure', { context: 'unavailable' });
  };
};

export { useRefusal };
