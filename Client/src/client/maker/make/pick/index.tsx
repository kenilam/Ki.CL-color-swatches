import React from 'react';

// Components
import { Form, Layout } from 'design/components';

// Partials
import { Field } from './field';
import { ColorSwatches } from './color-swatches';

// Context
import { useMakerContext } from 'color-swatches/client/maker/context';

// Hooks
import { usePick } from './use-pick';

// Constants
import { FORM } from 'color-swatches/client/maker/constants';

const Pick: React.FunctionComponent = () => {
  const { form, submit } = usePick();
  const { busy } = useMakerContext();

  return (
    <Form {...form} id={FORM} onSubmit={submit}>
      <Layout autoFlow='row' gap='narrow' justifyItems='stretch'>
        <fieldset className='kicl-inline-size-full' disabled={busy}>
          <Field />
          <ColorSwatches />
        </fieldset>
      </Layout>
    </Form>
  );
};

export { Pick };
