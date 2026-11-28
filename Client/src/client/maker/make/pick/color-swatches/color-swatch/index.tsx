import React from 'react';

// API
import { useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchListDocument } from 'color-swatches/generated/graphql';

// Components
import { HyperLink, Image, ListItem } from 'design/components';

// Routes
import { useParams } from 'design/router';

// Hooks
import { useChoose } from './use-choose';

// Partials
import { Current } from './current';

// Styles
import './styles.scss';

// Constants
import { useColorSwatchesContext } from 'color-swatches/client/context';
import { PARAM } from 'color-swatches/client/constants';
import { CLASS_NAME as MAKER } from 'color-swatches/client/maker/constants';

// Files
import { toFile } from 'color-swatches/files';

const CLASS_NAME = `${MAKER}__color-swatch`;

type Props = { id: string };

const ColorSwatch: React.FunctionComponent<Props> = ({ id }) => {
  const { toPath } = useColorSwatchesContext();
  const { [PARAM]: current } = useParams();
  const choose = useChoose();
  const { data } = useQuery(Kicl_ColorSwatchListDocument);
  const colorSwatch = data?.colorSwatchList.find((match) => {
    return match.id === id;
  });

  if (!colorSwatch?.hex || !colorSwatch.name || !colorSwatch.still) {
    return null;
  }

  const hex = colorSwatch.hex.toLowerCase();

  return (
    <ListItem>
      <HyperLink
        after={id === current ? <Current /> : null}
        before={
          <Image
            alt=''
            className={CLASS_NAME}
            data={toFile(colorSwatch.still)}
            loading='lazy'
          />
        }
        display={false}
        lookLikeButton
        onClick={() => {
          choose(hex);
        }}
        replace
        size='small'
        to={toPath(colorSwatch)}
        variant='secondary'
        viewTransition={false}
      >
        {colorSwatch.name}
      </HyperLink>
    </ListItem>
  );
};

export { ColorSwatch };
