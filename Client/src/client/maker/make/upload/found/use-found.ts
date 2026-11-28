// API
import { skipToken, useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchDocument } from 'color-swatches/generated/graphql';

// Context
import { useMakerContext } from 'color-swatches/client/maker/context';

// The color swatch being made from the picture: undefined before an upload, null while its color is found.
const useFound = () => {
  const { busy, pending } = useMakerContext();
  const { data } = useQuery(
    Kicl_ColorSwatchDocument,
    pending
      ? { fetchPolicy: 'cache-first', variables: { id: pending } }
      : skipToken
  );
  const colorSwatch = data?.colorSwatch;

  if (!busy || colorSwatch?.failure) {
    return undefined;
  }

  return colorSwatch?.hex && colorSwatch.name
    ? { hex: colorSwatch.hex, name: colorSwatch.name }
    : null;
};

export { useFound };
