import React from 'react';

// Routes
import { Navigate, Route, Routes } from 'design/router';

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
        <Route path='*' element={<Navigate replace to='..' />} />
      </Routes>
    </ColorSwatchesProvider>
  );
};

export { ColorSwatches };
