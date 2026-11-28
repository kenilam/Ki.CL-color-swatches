import { useEffect } from 'react';

// API
import { useApolloClient } from '@apollo/client/react';
import { Kicl_ColorSwatchAllowanceDocument, Kicl_ColorSwatchListDocument } from 'color-swatches/generated/graphql';

// Constants
import { MAKER } from 'color-swatches/client/constants';

const useRefresh = () => {
  const client = useApolloClient();

  useEffect(() => {
    const sheet = document.getElementById(MAKER);

    if (!sheet) {
      return;
    }

    const toggle = (event: Event) => {
      if ((event as ToggleEvent).newState !== 'open') {
        return;
      }

      void client.refetchQueries({
        include: [Kicl_ColorSwatchAllowanceDocument, Kicl_ColorSwatchListDocument],
      });
    };

    sheet.addEventListener('toggle', toggle);

    return () => {
      sheet.removeEventListener('toggle', toggle);
    };
  }, [client]);
};

export { useRefresh };
