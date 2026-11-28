// API
import { useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchAllowanceDocument } from 'color-swatches/generated/graphql';

// Hooks
import { useExact } from 'color-swatches/client/maker/use-exact';
import { useSpent } from 'color-swatches/client/use-spent';

// Context
import { useMaker } from 'color-swatches/client/maker/context';

const useGenerate = () => {
  const { busy, mode } = useMaker();
  const { data } = useQuery(Kicl_ColorSwatchAllowanceDocument);
  const exact = useExact();
  const spent = useSpent();
  const making = busy || Boolean(data?.colorSwatchAllowance.busy);

  return {
    busy: making,
    disabled: !making && (spent || (mode === 'pick' && exact)),
  };
};

export { useGenerate };
