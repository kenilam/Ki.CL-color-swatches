// API
import { useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchListDocument } from 'color-swatches/generated/graphql';

// Components
import { useWatch } from 'design/components';

// Routes
import { useParams } from 'design/router';

// Context
import { useMakerContext } from 'color-swatches/client/maker/context';

// Hooks
import { useExact } from 'color-swatches/client/maker/use-exact';

// Helpers
import { nearestOf } from 'color-swatches/client/maker/make/pick/nearest';

// Constants
import { PARAM } from 'color-swatches/client/constants';

// How the color swatch on the page relates to the picked color: the same color, the nearest one, or neither.
const useMatch = () => {
  const { [PARAM]: current } = useParams();
  const { pick } = useMakerContext();
  const picked = useWatch({ control: pick.control, name: 'hex' });
  const { data } = useQuery(Kicl_ColorSwatchListDocument);
  const exact = useExact();

  if (exact) {
    return 'exact';
  }

  const nearest = nearestOf(data?.colorSwatchList ?? [], picked);

  return nearest?.id === current ? 'closest' : null;
};

export { useMatch };
