import React from 'react';

// Components
import { Heading } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

const Header: React.FunctionComponent = () => {
  const { t } = useTranslation('color-swatches');

  return (
    <Heading dense is='h2' lookLike='h3'>
      {t('experiment')}
    </Heading>
  );
};

export { Header };
