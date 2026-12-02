import React from 'react';

// API
import { skipToken, useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchDocument } from 'color-swatches/generated/graphql';

// Components
import { Animated, Text } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

// Context
import { useMakerContext } from 'color-swatches/client/maker/context';

const STAGES = {
  ANIMATING: 'animating',
  ENCODING: 'encoding',
  DRAWING: 'drawing',
  NAMING: 'naming',
} as const;

const Progress: React.FunctionComponent = () => {
  const { t } = useTranslation('color-swatches');
  const { pending } = useMakerContext();
  const { data } = useQuery(
    Kicl_ColorSwatchDocument,
    pending
      ? { fetchPolicy: 'cache-first', variables: { id: pending } }
      : skipToken
  );
  const colorSwatch = data?.colorSwatch;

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

  const status = t('stage', { context: STAGES[colorSwatch.stage] });

  return (
    <>
      <Text is='p' role='status' variant='secondary'>
        <Animated.Text is='span' key={status} split='word'>
          {status}
        </Animated.Text>
      </Text>
      <Text is='p' lookLike='small' variant='secondary'>
        {t('hint', { context: 'wait' })}
      </Text>
    </>
  );
};

export { Progress };
