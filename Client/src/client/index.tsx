import React from 'react';

// Routes
import { Routes } from 'design/router';

// Partials
import { Provider } from './base';
import { Card } from './card';
import { Home } from './home';

/** The whole experiment, with routes relative to wherever the host mounts it. Ki.CL loads it by this name. */
const Experiment: React.FunctionComponent = () => {
  return (
    <Provider>
      <Routes>
        {Home}
        {Card}
      </Routes>
    </Provider>
  );
};

export { Experiment };
