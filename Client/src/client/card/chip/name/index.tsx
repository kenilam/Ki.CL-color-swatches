import React from 'react';

// Components
import { Heading, Skeleton } from 'design/components';

// Hooks
import { useCard } from 'color-swatches/client/use-card';

const Name: React.FunctionComponent = () => {
  const colorSwatch = useCard();

  if (colorSwatch?.name) {
    return (
      <Heading dense is='h1' lookLike='h2'>
        {colorSwatch.name}
      </Heading>
    );
  }

  return colorSwatch === null ? null : <Skeleton className='kicl-inline-size-md' />;
};

export { Name };
