import { useEffect } from 'react';

// API
import {
  skipToken,
  useApolloClient,
  useQuery,
  useSubscription,
} from '@apollo/client/react';
import {
  Kicl_ColorSwatchAllowanceDocument,
  Kicl_ColorSwatchDocument,
  Kicl_ColorSwatchUpdatedDocument,
} from 'color-swatches/generated/graphql';

// Routes
import { useNavigate } from 'design/router';

// Helpers
import { closeMaker } from 'color-swatches/client/maker/close';

// Context
import { useMakerContext } from 'color-swatches/client/maker/context';

// Constants
import { useColorSwatchesContext } from 'color-swatches/client/context';

// Opens a new color swatch once its photograph exists, not before, wherever the sheet is.
const Watch: React.FunctionComponent = () => {
  const client = useApolloClient();
  const navigate = useNavigate();
  const { toPath } = useColorSwatchesContext();
  const { pending, setPending } = useMakerContext();
  const { data } = useQuery(
    Kicl_ColorSwatchDocument,
    pending ? { variables: { id: pending } } : skipToken
  );
  const colorSwatch =
    data?.colorSwatch?.id === pending ? data.colorSwatch : null;
  const status = colorSwatch?.status;

  useSubscription(Kicl_ColorSwatchUpdatedDocument, {
    skip: status !== 'MAKING',
    variables: { id: pending ?? '' },
  });

  // The service decides whether one is being made, so it's asked again once the run ends, however the end arrived.
  useEffect(() => {
    if (!status || status === 'MAKING') {
      return;
    }

    void client.refetchQueries({
      include: [Kicl_ColorSwatchAllowanceDocument],
    });
  }, [client, status]);

  useEffect(() => {
    if (!colorSwatch?.still) {
      return;
    }

    setPending(null);
    closeMaker();
    navigate(toPath(colorSwatch));
  }, [navigate, setPending, colorSwatch, toPath]);

  return null;
};

export { Watch };
