// Hooks
import { useExact } from 'color-swatches/client/maker/use-exact';
import { useSpent } from 'color-swatches/client/use-spent';

// Context
import { useMaker } from 'color-swatches/client/maker/context';

const useGenerate = () => {
  const { busy, mode } = useMaker();
  const exact = useExact();
  const spent = useSpent();

  return {
    busy,
    disabled: !busy && (spent || (mode === 'pick' && exact)),
  };
};

export { useGenerate };
