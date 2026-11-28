import React, { PropsWithChildren, createContext, useContext } from 'react';

// Hooks
import { useValue } from './use-value';

type ContextValue = ReturnType<typeof useValue>;

const Context = createContext<ContextValue | null>(null);

// The forms and the footer's button are in different parts of the sheet, so the picked color, the request and the color swatch being made are kept here.
const MakerProvider: React.FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  const value = useValue();

  return <Context.Provider value={value}>{children}</Context.Provider>;
};

const useMakerContext = () => {
  const value = useContext(Context);

  if (!value) {
    throw new Error('useMakerContext needs the MakerProvider around it.');
  }

  return value;
};

export { MakerProvider, useMakerContext };
export type { Mode, PickValues } from './use-value';
