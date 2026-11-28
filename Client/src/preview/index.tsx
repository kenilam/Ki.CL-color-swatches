import React from 'react';

// Partials
import { Film } from 'color-swatches/film';

// Hooks
import { usePreset } from 'color-swatches/use-preset';

// The preset's film, for the pages Ki.CL shows this experiment on.
const Preview: React.FunctionComponent = () => {
  const preset = usePreset();

  return preset ? <Film id={preset.id} /> : null;
};

export { Preview };
