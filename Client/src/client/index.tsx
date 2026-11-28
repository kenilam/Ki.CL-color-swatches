import React from 'react';

// Routes
import { Routes } from 'design/router';

// Partials
import { ColorSwatchesProvider } from './context';
import { Card } from './card';
import { Home } from './home';

// Ki.CL loads it by this name, and mounts it wherever it likes.
const ColorSwatches: React.FunctionComponent = () => {
  return (
    <ColorSwatchesProvider>
      <Routes>
        {Home}
        {Card}
      </Routes>
    </ColorSwatchesProvider>
  );
};

export { ColorSwatches };
