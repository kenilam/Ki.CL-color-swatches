// Hooks
import { useTranslation } from 'design/hooks';

const Words = ({ context }: { context: 'failed' | 'cookies' }) => {
  const { t } = useTranslation('color-swatches');

  return t('session', { context });
};

export { Words };
