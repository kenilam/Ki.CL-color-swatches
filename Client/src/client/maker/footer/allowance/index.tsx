import React from 'react';

// API
import { useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchAllowanceDocument } from 'color-swatches/generated/graphql';

// Components
import {
  Animation,
  Badge,
  BadgeLabel,
  type BadgeProps,
  Skeleton,
} from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

const Allowance: React.FunctionComponent = () => {
  const { t } = useTranslation('color-swatches');
  const { data } = useQuery(Kicl_ColorSwatchAllowanceDocument);

  if (!data) {
    return <Skeleton className='kicl-inline-size-md' />;
  }

  const { limit, remaining } = data.colorSwatchAllowance;

  let level: BadgeProps['level'] = 'confirm';

  if (remaining <= limit / 2) {
    level = 'warning';
  }

  if (remaining <= 1) {
    level = 'error';
  }

  return (
    <Animation>
      <Badge level={level} size='small'>
        <BadgeLabel>
          {t('label', { context: 'allowance' })}
        </BadgeLabel>
        {t('color_swatches_left', { count: remaining })}
      </Badge>
    </Animation>
  );
};

export { Allowance };
