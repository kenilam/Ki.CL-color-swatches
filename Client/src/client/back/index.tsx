import React from 'react';

// Libraries
import classNames from 'classnames';

// Components
import { BackLink } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

// Constants
import { useBase } from 'color-swatches/client/context';

const Back: React.FunctionComponent = () => {
  const { t } = useTranslation('color-swatches');
  const experiments = useBase().replace(/\/[^/]+$/, '') || '/';

  return (
    <BackLink
      className={classNames('kicl-align-self-start', 'kicl-position-relative')}
      label={t('experiments')}
      to={experiments}
    />
  );
};

export { Back };
