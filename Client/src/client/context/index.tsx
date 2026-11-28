import React, { createContext, useCallback, useContext } from 'react';

// Routes
import { useLocation, useParams, type LinkProps } from 'design/router';

// API
import type { ColorSwatchFieldsFragment } from 'color-swatches/generated/graphql';

// The path the host mounted the page at: what it matched, without the `*` it hands down.
const BaseContext = createContext('');

const Provider: React.FunctionComponent<React.PropsWithChildren> = ({ children }) => {
  const { pathname } = useLocation();
  const { '*': rest = '' } = useParams();
  const base = pathname.slice(0, pathname.length - rest.length).replace(/\/$/, '');

  return <BaseContext.Provider value={base}>{children}</BaseContext.Provider>;
};

const useBase = () => useContext(BaseContext);

const usePath = () => {
  const base = useBase();

  return useCallback(
    ({ id }: Partial<Pick<ColorSwatchFieldsFragment, 'id'>> = {}): LinkProps['to'] => (id ? `${base}/${id}` : base),
    [base],
  );
};

export { Provider, useBase, usePath };
