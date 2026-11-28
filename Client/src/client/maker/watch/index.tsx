import { useEffect } from 'react';

// API
import { skipToken, useQuery, useSubscription } from '@apollo/client/react';
import { Kicl_ColorSwatchDocument, Kicl_ColorSwatchUpdatedDocument } from 'color-swatches/generated/graphql';

// Routes
import { useNavigate } from 'design/router';

// Helpers
import { closeMaker } from 'color-swatches/client/maker/close';

// Context
import { useMaker } from 'color-swatches/client/maker/context';

// Constants
import { usePath } from 'color-swatches/client/context';

// Opens a new color swatch once its photograph exists, not before, wherever the sheet is.
const Watch: React.FunctionComponent = () => {
  const navigate = useNavigate();
  const toPath = usePath();
  const { pending, setPending } = useMaker();
  const { data } = useQuery(
    Kicl_ColorSwatchDocument,
    pending ? { variables: { id: pending } } : skipToken
  );
  const colorSwatch = data?.colorSwatch;

  useSubscription(Kicl_ColorSwatchUpdatedDocument, {
    skip: !pending,
    variables: { id: pending ?? '' },
  });

  useEffect(() => {
    if (!colorSwatch?.still || colorSwatch.id !== pending) {
      return;
    }

    setPending(null);
    closeMaker();
    navigate(toPath(colorSwatch));
  }, [navigate, pending, setPending, colorSwatch, toPath]);

  return null;
};

export { Watch };
