import React from 'react';

// Components
import { Layout } from 'design/components';

// Hooks
import { useCard } from 'color-swatches/client/use-card';

// Partials
import { Value } from './value';

// Constants
import { TERMS } from './constants';

const Values: React.FunctionComponent = () => {
  const colorSwatch = useCard();

  if (colorSwatch === null) {
    return null;
  }

  return (
    <Layout gap='narrowest'>
      <dl>
        {TERMS.map((term) => {
          return <Value key={term} term={term} />;
        })}
      </dl>
    </Layout>
  );
};

export { Values };
