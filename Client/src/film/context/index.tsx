import React, {
  PropsWithChildren,
  createContext,
  useContext,
  useMemo,
  useState,
} from 'react';

type ContextValue = {
  loading: boolean;
  muted: boolean;
  paused: boolean;
  setLoading: (loading: boolean) => void;
  setMuted: (muted: boolean) => void;
  setPaused: (paused: boolean) => void;
};

const Context = createContext<ContextValue | null>(null);

// Whether the film can play yet, and whether the visitor paused it and turned its sound on, shared by the film and the chip's buttons.
const FilmProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const [loading, setLoading] = useState(true);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const value = useMemo(() => {
    return { loading, muted, paused, setLoading, setMuted, setPaused };
  }, [loading, muted, paused]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

// Null outside a provider, as in the preview, where the film plays without sound.
const useFilmContext = () => {
  return useContext(Context);
};

export { FilmProvider, useFilmContext };
