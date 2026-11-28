// API
import { useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchAllowanceDocument } from 'color-swatches/generated/graphql';

const useSpent = () => {
  const { data } = useQuery(Kicl_ColorSwatchAllowanceDocument);

  return data?.colorSwatchAllowance.remaining === 0;
};

export { useSpent };
