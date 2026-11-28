import { useMemo } from 'react';

// API
import { useMutation } from '@apollo/client/react';
import {
  Kicl_ColorSwatchAllowanceDocument,
  Kicl_ColorSwatchUploadDocument,
} from 'color-swatches/generated/graphql';

// Components
import { useForm, valibotResolver } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

// Context
import { useMakerContext } from 'color-swatches/client/maker/context';
import { useRefusal } from 'color-swatches/client/maker/make/use-refusal';

// Schema
import { uploadSchema, type UploadValues } from './schema';

const toBase64 = (file: File) => {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      return resolve(String(reader.result).split(',')[1] ?? '');
    };
    reader.onerror = () => {
      return reject(reader.error);
    };
    reader.readAsDataURL(file);
  });
};

const useUpload = () => {
  const refusal = useRefusal();
  const { t } = useTranslation('color-swatches');
  const { setPending, setSending } = useMakerContext();
  const schema = useMemo(() => {
    return uploadSchema(t);
  }, [t]);
  const form = useForm<UploadValues>({ resolver: valibotResolver(schema) });
  const [upload] = useMutation(Kicl_ColorSwatchUploadDocument, {
    awaitRefetchQueries: true,
    refetchQueries: [Kicl_ColorSwatchAllowanceDocument],
  });

  const submit = form.handleSubmit(async ({ file }) => {
    setSending(true);

    try {
      const data = await toBase64(file);
      const { data: result } = await upload({ variables: { file: { data } } });

      if (result) {
        setPending(result.colorSwatchUpload.id);
      }
    } catch (error) {
      form.setError('file', { message: refusal(error) });
    } finally {
      setSending(false);
    }
  });

  return { form, submit };
};

export { useUpload };
