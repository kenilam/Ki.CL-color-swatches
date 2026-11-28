// API
import { skipToken, useQuery, useSubscription } from '@apollo/client/react';
import { Kicl_ColorSwatchAllowanceDocument, Kicl_ColorSwatchDocument, Kicl_ColorSwatchListDocument, Kicl_ColorSwatchUpdatedDocument } from 'color-swatches/generated/graphql';

// Routes
import { useParams } from 'design/router';

// Constants
import { PARAM } from 'color-swatches/client/constants';

const useColorSwatch = () => {
  const { [PARAM]: id } = useParams();
  const { data, loading } = useQuery(
    Kicl_ColorSwatchDocument,
    id ? { variables: { id } } : skipToken
  );
  const making = data?.colorSwatch?.status === 'MAKING';

  useSubscription(Kicl_ColorSwatchUpdatedDocument, {
    onData: ({ client, data: { data: pushed } }) => {
      const status = pushed?.colorSwatchUpdated?.status;

      if (!status || status === 'MAKING') {
        return;
      }

      void client.refetchQueries({
        include: [Kicl_ColorSwatchAllowanceDocument, Kicl_ColorSwatchListDocument],
      });
    },
    skip: !id || !making,
    variables: { id: id ?? '' },
  });

  return { id: id ?? null, loading, missing: !loading && !data?.colorSwatch };
};

export { useColorSwatch };
