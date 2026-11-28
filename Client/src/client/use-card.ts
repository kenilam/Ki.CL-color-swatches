// API
import { skipToken, useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchDocument } from 'color-swatches/generated/graphql';

// Routes
import { useParams } from 'design/router';

// Constants
import { PARAM } from 'color-swatches/client/constants';

const useCard = () => {
  const { [PARAM]: id } = useParams();
  const { data } = useQuery(
    Kicl_ColorSwatchDocument,
    id ? { fetchPolicy: 'cache-first', variables: { id } } : skipToken
  );

  return data?.colorSwatch;
};

export { useCard };
