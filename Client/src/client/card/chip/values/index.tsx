import React from 'react';

// Components
import { Layout } from 'design/components';

// Partials
import { Value } from './value';

// Constants
import { TERMS } from './constants';

const Values: React.FunctionComponent = () => {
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
