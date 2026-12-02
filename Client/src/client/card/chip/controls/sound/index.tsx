import React from 'react';

// Icons
import * as Tb from 'react-icons/tb';

// Components
import { Button } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';
import { useCard } from 'color-swatches/client/use-card';
import { useTone } from './use-tone';

// Context
import { useFilmContext } from 'color-swatches/film/context';

// Turns the color swatch's sound on and off: its tone, with the film's own sound over it. Shown once the film plays, and busy while the tone loads or the film's sound is being finished.
const Sound: React.FunctionComponent = () => {
  const { t } = useTranslation('color-swatches');
  const card = useCard();
  const film = useFilmContext();
  const loading = useTone();

  if (!film || film.loading || !card?.video || (!card.audio && !card.tone)) {
    return null;
  }

  const { muted, setMuted } = film;
  const busy = loading || card.stage === 'ENCODING';

  return (
    <Button
      aria-label={t('action', { context: muted ? 'sound_on' : 'sound_off' })}
      aria-pressed={!muted}
      busy={busy}
      disabled={busy}
      onClick={() => {
        setMuted(!muted);
      }}
      size='small'
      variant='secondary'
    >
      {muted ? <Tb.TbVolumeOff aria-hidden /> : <Tb.TbVolume aria-hidden />}
    </Button>
  );
};

export { Sound };
