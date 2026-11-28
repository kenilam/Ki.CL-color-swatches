// API
import { skipToken, useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchDocument } from 'color-swatches/generated/graphql';

// Helpers
import { isLight } from 'color-swatches/color';

const useTheme = (id: string | null) => {
  const { data } = useQuery(
    Kicl_ColorSwatchDocument,
    id ? { fetchPolicy: 'cache-first', variables: { id } } : skipToken
  );
  const hex = data?.colorSwatch?.hex;

  return hex && isLight(hex) ? 'kicl--theme--light' : 'kicl--theme--dark';
};

export { useTheme };
