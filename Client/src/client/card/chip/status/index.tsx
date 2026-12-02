import React from 'react';

// Components
import { Animated, Text } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';
import { useCard } from 'color-swatches/client/use-card';

const STAGES = {
  ANIMATING: 'animating',
  ENCODING: 'encoding',
  DRAWING: 'drawing',
  NAMING: 'naming',
} as const;

const Status: React.FunctionComponent = () => {
  const { t } = useTranslation('color-swatches');
  const colorSwatch = useCard();

  if (colorSwatch === null) {
    return (
      <Text is='p' variant='secondary'>
        {t('missing')}
      </Text>
    );
  }

  if (colorSwatch?.failure) {
    return (
      <Text is='p' level='error'>
        {t('failure', {
          context:
            colorSwatch.failure === 'REJECTED' ? 'rejected' : 'unavailable',
        })}
      </Text>
    );
  }

  if (!colorSwatch?.stage) {
    return null;
  }

  const status = t('stage', {
    context: STAGES[colorSwatch.stage],
  });

  return (
    <Text is='p' role='status' variant='secondary'>
      <Animated.Text is='span' key={status} split='word'>
        {status}
      </Animated.Text>
    </Text>
  );
};

export { Status };
