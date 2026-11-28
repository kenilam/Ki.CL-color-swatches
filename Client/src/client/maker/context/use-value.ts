import { useMemo, useState } from 'react';

// API
import { useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchAllowanceDocument } from 'color-swatches/generated/graphql';

// Components
import { useForm } from 'design/components';

// Hooks
import { useCard } from 'color-swatches/client/use-card';

type Mode = 'pick' | 'upload';

type PickValues = { hex: string };

const START = '#808080';

const useValue = () => {
  const hex = useCard()?.hex;
  const pick = useForm<PickValues>({
    resetOptions: { keepDirtyValues: true },
    values: { hex: (hex ?? START).toLowerCase() },
  });
  const { data } = useQuery(Kicl_ColorSwatchAllowanceDocument);
  const [mode, setMode] = useState<Mode>('pick');
  const [pending, setPending] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const making = Boolean(data?.colorSwatchAllowance.busy);

  return useMemo(() => {
    return {
      busy: sending || making,
      mode,
      pending,
      pick,
      setMode,
      setPending,
      setSending,
    };
  }, [making, mode, pending, pick, sending]);
};

export { useValue, type Mode, type PickValues };
