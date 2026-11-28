import React from 'react';

// Components
import { Sheet } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';
import { useRefresh } from './use-refresh';

// Partials
import { MakerProvider } from './context';
import { Footer } from './footer';
import { Header } from './header';
import { Intro } from './intro';
import { Make } from './make';
import { Progress } from './progress';
import { Watch } from './watch';

// Constants
import { MAKER } from 'color-swatches/client/constants';
import { CLASS_NAME } from './constants';

type Props = Pick<React.ComponentProps<typeof Sheet>, 'defaultOpen'>;

const Maker: React.FunctionComponent<Props> = ({ defaultOpen }) => {
  const { t } = useTranslation('color-swatches');

  useRefresh();

  return (
    <MakerProvider>
      <Sheet
        aria-label={t('action', { context: 'find' })}
        className={CLASS_NAME}
        defaultOpen={defaultOpen}
        footer={<Footer />}
        header={<Header />}
        id={MAKER}
      >
        <Intro />
        <Make />
        <Progress />
      </Sheet>
      <Watch />
    </MakerProvider>
  );
};

export { Maker };
