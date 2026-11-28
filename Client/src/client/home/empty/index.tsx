import React from 'react';

// Libraries
import classNames from 'classnames';

// Components
import { Frame, Layout } from 'design/components';

// Partials
import { Back } from 'color-swatches/client/back';
import { Maker } from 'color-swatches/client/maker';
import { Open } from 'color-swatches/client/open';

// Constants
import { CLASS_NAME as HOME } from 'color-swatches/client/home/constants';

const Empty: React.FunctionComponent = () => {
  return (
    <>
      <Frame>
        <Layout
          alignItems='center'
          autoFlow='column'
          display='flex'
          gap='normal'
        >
          <article
            className={classNames(
              `${HOME}__empty`,
              'kicl--theme--dark',
              'kicl-position-relative'
            )}
          >
            <Back />
            <Open className='kicl-margin-block-auto' />
          </article>
        </Layout>
      </Frame>
      <Maker defaultOpen />
    </>
  );
};

export { Empty };
