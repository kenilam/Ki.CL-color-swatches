import React from 'react';

// Libraries
import classNames from 'classnames';

// Components
import { Frame, Layout } from 'design/components';

// Routes
import { Navigate } from 'design/router';

// Partials
import { Back } from 'color-swatches/client/back';
import { FilmProvider } from 'color-swatches/film/context';
import { Maker } from 'color-swatches/client/maker';
import { Open } from 'color-swatches/client/open';
import { Article } from './article';
import { Backdrop } from './backdrop';
import { Chip } from './chip';
import { More } from './more';

// Styles
import './styles.scss';

// Hooks
import { useRouteTheme } from 'color-swatches/client/use-route-theme';
import { useColorSwatch } from './use-color-swatch';

// Constants
import { CLASS_NAME, DRIFT } from './constants';

const Contents: React.FunctionComponent = () => {
  const { missing } = useColorSwatch();
  const theme = useRouteTheme();

  if (missing) {
    return <Navigate replace to='..' />;
  }

  return (
    <FilmProvider>
      <Frame grow>
        <Layout
          alignItems='center'
          autoFlow='column'
          display='flex'
          gap='normal'
        >
          <article
            className={classNames(
              CLASS_NAME,
              theme,
              'kicl-padding-block-frame',
              'kicl-padding-inline-frame-columns-12',
              'kicl-position-relative'
            )}
          >
            <Backdrop />
            <Back />
            <Open
              className={classNames(
                DRIFT,
                'kicl-margin-block-start-auto',
                'kicl-position-relative'
              )}
            />
            <Chip />
            <More />
          </article>
        </Layout>
      </Frame>
      <Article />
      <Maker />
    </FilmProvider>
  );
};

export { Contents };
