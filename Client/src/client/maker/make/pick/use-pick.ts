// API
import { useMutation } from '@apollo/client/react';
import {
  Kicl_ColorSwatchAllowanceDocument,
  Kicl_ColorSwatchPickDocument,
} from 'color-swatches/generated/graphql';

// Routes
import { useNavigate } from 'design/router';

// Helpers
import { closeMaker } from 'color-swatches/client/maker/close';

// Context
import { useMakerContext } from 'color-swatches/client/maker/context';

// Constants
import { useColorSwatchesContext } from 'color-swatches/client/context';
import { useRefusal } from 'color-swatches/client/maker/make/use-refusal';

const usePick = () => {
  const refusal = useRefusal();
  const navigate = useNavigate();
  const { toPath } = useColorSwatchesContext();
  const { pick: form, setPending, setSending } = useMakerContext();
  const [pick] = useMutation(Kicl_ColorSwatchPickDocument, {
    awaitRefetchQueries: true,
    refetchQueries: [Kicl_ColorSwatchAllowanceDocument],
  });

  const submit = form.handleSubmit(async (values) => {
    setSending(true);

    try {
      const { data } = await pick({ variables: { hex: values.hex } });
      const colorSwatch = data?.colorSwatchPick;

      if (!colorSwatch) {
        return;
      }

      if (!colorSwatch.still) {
        setPending(colorSwatch.id);

        return;
      }

      closeMaker();
      navigate(toPath(colorSwatch));
    } catch (error) {
      form.setError('hex', { message: refusal(error) });
    } finally {
      setSending(false);
    }
  });

  return { form, submit };
};

export { usePick };
