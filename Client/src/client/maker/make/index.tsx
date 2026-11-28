import React from 'react';

// Components
import { Layout, Segmented, SegmentedItem } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';
import { useSpent } from 'color-swatches/client/use-spent';

// Context
import {
  useMakerContext,
  type Mode,
} from 'color-swatches/client/maker/context';

// Partials
import { Pick } from './pick';
import { Upload } from './upload';
import { UploadOption } from './upload-option';

const MODES = {
  pick: <Pick />,
  upload: <Upload />,
};

const Make: React.FunctionComponent = () => {
  const { t } = useTranslation('color-swatches');
  const { busy, mode, setMode } = useMakerContext();
  const spent = useSpent();
  const shown = spent ? 'pick' : mode;

  return (
    <Layout autoFlow='row' gap='narrow' justifyItems='stretch'>
      <section aria-label={t('action', { context: 'find' })}>
        <Segmented
          aria-label={t('label', { context: 'source' })}
          collapse='stack'
          disabled={busy}
          onValueChange={(value) => {
            setMode(value as Mode);
          }}
          value={shown}
        >
          <SegmentedItem value='pick'>
            {t('mode', { context: 'pick' })}
          </SegmentedItem>
          <SegmentedItem disabled={spent} value='upload'>
            <UploadOption />
          </SegmentedItem>
        </Segmented>
        {MODES[shown]}
      </section>
    </Layout>
  );
};

export { Make };
