import React from 'react';

// API
import { Provider } from 'api/client';

// Routes
import { Route, Router } from 'design/router';

// Hooks
import { useResponsive } from 'design/hooks';

// Experiment
import { ColorSwatches } from 'color-swatches/client';

import { Header } from './header';
import { Session } from './session';

const Standalone: React.FunctionComponent = () => {
  useResponsive();

  return (
    <Session>
      <Provider>
        <Header />
        <Router>
          <Route path='/*' element={<ColorSwatches />} />
        </Router>
      </Provider>
    </Session>
  );
};

export { Standalone };
