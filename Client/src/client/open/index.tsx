import React from 'react';

// Icons
import * as Tb from 'react-icons/tb';

// Components
import { Button } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

// Constants
import { MAKER } from 'color-swatches/client/constants';

type Props = Pick<React.ComponentProps<typeof Button>, 'className'>;

const Open: React.FunctionComponent<Props> = ({ className }) => {
  const { t } = useTranslation('color-swatches');

  return (
    <Button
      before={<Tb.TbSparkles aria-hidden />}
      className={className}
      popoverTarget={MAKER}
      size='small'
      variant='primary'
    >
      {t('action', { context: 'find' })}
    </Button>
  );
};

export { Open };
