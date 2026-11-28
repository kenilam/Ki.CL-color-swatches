import React from 'react';

// Libraries
import classNames from 'classnames';

// Components
import { Card, Layout } from 'design/components';

// Partials
import { Controls } from 'color-swatches/client/card/chip/controls';
import { Credit } from 'color-swatches/client/card/chip/credit';
import { Name } from 'color-swatches/client/card/chip/name';
import { Status } from 'color-swatches/client/card/chip/status';
import { Values } from 'color-swatches/client/card/chip/values';
import { Window } from 'color-swatches/client/card/chip/window';

// Hooks
import { useCard } from 'color-swatches/client/use-card';

// Helpers
import { isWhite } from 'color-swatches/client/oklab';

// Constants
import {
  CLASS_NAME,
  PANE,
  WHITE,
} from 'color-swatches/client/card/chip/constants';

const Narrower: React.FunctionComponent = () => {
  const hex = useCard()?.hex;

  return (
    <Card
      className={classNames(
        CLASS_NAME,
        `${CLASS_NAME}--narrower`,
        'kicl--theme--light',
        'kicl-position-relative',
        { [WHITE]: Boolean(hex && isWhite(hex)) }
      )}
      gap='narrow'
      is='section'
      size={2}
      style={hex ? { color: hex } : undefined}
    >
      <Window>
        <header>
          <Name />
          <Status />
        </header>
        <span
          aria-hidden
          className={classNames(PANE, 'kicl-aspect-ratio-video')}
        />
        <Layout gap='narrow'>
          <footer>
            <Values />
            <Controls />
          </footer>
        </Layout>
        <Credit />
      </Window>
    </Card>
  );
};

export { Narrower };
