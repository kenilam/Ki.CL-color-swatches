import React from 'react';

// Icons
import * as Tb from 'react-icons/tb';

// Components
import { Button } from 'design/components';

// Hooks
import { useResponsive, useTranslation } from 'design/hooks';
import { useCard } from 'color-swatches/client/use-card';

// Context
import { useFilmContext } from 'color-swatches/film/context';

// Busy until the film exists, then pauses and plays it, Gemini's film included while it's encoded.
const Play: React.FunctionComponent = () => {
  const { t } = useTranslation('color-swatches');
  const film = useFilmContext();
  const card = useCard();
  const making = Boolean(card?.stage && !card.video);
  const { prefersReducedMotion } = useResponsive();

  if (!film || prefersReducedMotion || (!card?.video && !making)) {
    return null;
  }

  const { paused, setPaused } = film;
  const loading = making || film.loading;
  const play = paused || making;

  return (
    <Button
      aria-label={t('action', { context: play ? 'play' : 'pause' })}
      busy={loading}
      disabled={loading}
      onClick={() => {
        setPaused(!paused);
      }}
      size='small'
      variant='secondary'
    >
      {play ? (
        <Tb.TbPlayerPlay aria-hidden />
      ) : (
        <Tb.TbPlayerPause aria-hidden />
      )}
    </Button>
  );
};

export { Play };
