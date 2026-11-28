// API
import { useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchExamplesDocument } from 'color-swatches/generated/graphql';

// Hooks
import { useResponsive } from 'design/hooks';

// Helpers
import { isLight } from './color';

const usePreset = () => {
  const { theme } = useResponsive();
  const { data } = useQuery(Kicl_ColorSwatchExamplesDocument);

  if (!data) {
    return undefined;
  }

  const examples = data.colorSwatchExamples;
  const matches = examples.find(
    ({ hex }) => hex !== null && isLight(hex) === (theme === 'light')
  );

  return matches ?? examples[0] ?? null;
};

export { usePreset };
