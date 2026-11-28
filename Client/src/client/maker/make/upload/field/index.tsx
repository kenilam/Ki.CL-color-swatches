import React from 'react';

// Components
import {
  FileInput,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormContext,
} from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

// Constants
import { ACCEPT, MAX_FILE_SIZE } from 'color-swatches/client/constants';
import type { UploadValues } from 'color-swatches/client/maker/make/upload/schema';

const Field: React.FunctionComponent = () => {
  const { t } = useTranslation('color-swatches');
  const { control } = useFormContext<UploadValues>();

  return (
    <FormField
      control={control}
      name='file'
      render={({ field: { name, onBlur, onChange, ref } }) => {
        return (
          <FormItem>
            <FormLabel>{t('label', { context: 'picture' })}</FormLabel>
            <FormControl>
              <FileInput
                accept={ACCEPT}
                name={name}
                onBlur={onBlur}
                onChange={(event) => {
                  return onChange(event.target.files?.[0]);
                }}
                ref={ref}
              />
            </FormControl>
            <FormDescription>
              {t('hint', { context: 'picture', size: MAX_FILE_SIZE })}
            </FormDescription>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export { Field };
