import React from 'react';

// API
import { ApolloProvider } from '@apollo/client/react';

// Routes
import { Navigate, Route, Router } from 'design/router';

// Hooks
import { useResponsive } from 'design/hooks';

import { client } from './apollo';
import { Header } from './header';
import { ColorSwatches } from 'color-swatches/client';
import { Session } from './session';

/** Stands in for Ki.CL when this runs on its own: a session, an API client and a router around the page. */
const Standalone: React.FunctionComponent = () => {
  // Ki.CL's header applies the theme; without that header, the stand-in does it.
  useResponsive();

  return (
    <Session>
      <ApolloProvider client={client}>
        {/* Inside the session and the client: its language switcher subscribes to the list of languages. */}
        <Header />
        <Router>
          <Route
            path='/experiments/color-swatches/*'
            element={<ColorSwatches />}
          />
          <Route
            path='*'
            element={<Navigate replace to='/experiments/color-swatches' />}
          />
        </Router>
      </ApolloProvider>
    </Session>
  );
};

export { Standalone };
