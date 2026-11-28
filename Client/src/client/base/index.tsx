import React, { createContext, useCallback, useContext } from 'react';

// Routes
import { useLocation, useParams, type LinkProps } from 'design/router';

// API
import type { ColorSwatchFieldsFragment } from 'color-swatches/generated/graphql';

/**
 * Where the page is mounted: the path the host's `experiments/:name/*` route
 * matched, without the `*` it hands down. Links build on it, so the remote
 * never names its own mount.
 */
const BaseContext = createContext('');

const Provider: React.FunctionComponent<React.PropsWithChildren> = ({ children }) => {
  const { pathname } = useLocation();
  const { '*': rest = '' } = useParams();
  const base = pathname.slice(0, pathname.length - rest.length).replace(/\/$/, '');

  return <BaseContext.Provider value={base}>{children}</BaseContext.Provider>;
};

const useBase = () => useContext(BaseContext);

/** The path of a color swatch's page, or of the experiment's own without one. */
const usePath = () => {
  const base = useBase();

  return useCallback(
    ({ id }: Partial<Pick<ColorSwatchFieldsFragment, 'id'>> = {}): LinkProps['to'] => (id ? `${base}/${id}` : base),
    [base],
  );
};

export { Provider, useBase, usePath };
