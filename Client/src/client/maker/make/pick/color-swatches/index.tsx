import React from 'react';

// API
import { useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchListDocument } from 'color-swatches/generated/graphql';

// Components
import { List } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';
import { useScroll } from './use-scroll';

// Partials
import { ColorSwatch } from './color-swatch';

// Styles
import './styles.scss';

// Constants
import { SWATCHES } from 'color-swatches/client/maker/make/pick/constants';

const ColorSwatches: React.FunctionComponent = () => {
  const { t } = useTranslation('color-swatches');
  const { data } = useQuery(Kicl_ColorSwatchListDocument);
  const ref = useScroll();

  return (
    <List
      aria-label={t('label', { context: 'color_swatches' })}
      autoFlow='row'
      className={SWATCHES}
      display='flex'
      gap='narrower'
      ref={ref}
      wrap
    >
      {data?.colorSwatchList.map(({ id }) => {
        return <ColorSwatch id={id} key={id} />;
      })}
    </List>
  );
};

export { ColorSwatches };
