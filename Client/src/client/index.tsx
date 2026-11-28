import React from 'react';

// Routes
import { Routes } from 'design/router';

// Partials
import { Provider } from './context';
import { Card } from './card';
import { Home } from './home';

// Ki.CL loads it by this name, and mounts it wherever it likes.
const ColorSwatches: React.FunctionComponent = () => {
  return (
    <Provider>
      <Routes>
        {Home}
        {Card}
      </Routes>
    </Provider>
  );
};

export { ColorSwatches };
