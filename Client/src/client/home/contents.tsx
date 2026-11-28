import React from 'react';

// Components
import { Spinner } from 'design/components';

// Routes
import { Navigate } from 'design/router';

// Hooks
import { usePreset } from 'color-swatches/client/use-preset';

// Partials
import { Empty } from './empty';

// Constants
import { usePath } from 'color-swatches/client/context';

const Contents: React.FunctionComponent = () => {
  const toPath = usePath();
  const preset = usePreset();

  if (preset === undefined) {
    return <Spinner position='inline' />;
  }

  return preset ? <Navigate replace to={toPath(preset)} /> : <Empty />;
};

export { Contents };
