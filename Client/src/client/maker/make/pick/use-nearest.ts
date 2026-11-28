import { useCallback } from 'react';

// API
import { useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchListDocument } from 'color-swatches/generated/graphql';

// Routes
import { useNavigate, useParams } from 'design/router';

// Helpers
import { nearestOf } from './nearest';

// Constants
import { useColorSwatchesContext } from 'color-swatches/client/context';
import { PARAM } from 'color-swatches/client/constants';

const useNearest = () => {
  const navigate = useNavigate();
  const { toPath } = useColorSwatchesContext();
  const { [PARAM]: current } = useParams();
  const { data } = useQuery(Kicl_ColorSwatchListDocument);

  return useCallback(
    (hex: string) => {
      const nearest = nearestOf(data?.colorSwatchList ?? [], hex);

      if (!nearest || nearest.id === current) {
        return;
      }

      navigate(toPath(nearest), { replace: true });
    },
    [current, data, navigate, toPath]
  );
};

export { useNearest };
