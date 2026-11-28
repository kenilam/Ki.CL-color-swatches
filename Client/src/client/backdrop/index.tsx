import React from 'react';

// Partials
import { Film } from 'color-swatches/client/film';

// Hooks
import { usePreset } from 'color-swatches/client/use-preset';

const Backdrop: React.FunctionComponent = () => {
  const preset = usePreset();

  return preset ? <Film id={preset.id} /> : null;
};

export { Backdrop };
