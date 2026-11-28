import React, {
  createContext,
  useContext,
  type PropsWithChildren,
} from 'react';

// Hooks
import { usePathContext } from './path-context';

type ContextValue = ReturnType<typeof usePathContext>;

const Context = createContext<ContextValue | null>(null);

const ColorSwatchesProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const path = usePathContext();

  const value = { ...path };

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useColorSwatchesContext = () => {
  const context = useContext(Context);

  if (!context) {
    throw new Error(
      'useColorSwatchesContext needs the ColorSwatchesProvider around it.'
    );
  }

  return context;
};

export { ColorSwatchesProvider, useColorSwatchesContext };
