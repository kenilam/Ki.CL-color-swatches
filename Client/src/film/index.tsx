import React from 'react';

// Libraries
import classNames from 'classnames';

// API
import { useQuery } from '@apollo/client/react';
import { Kicl_ColorSwatchDocument } from 'color-swatches/generated/graphql';

// Components
import { Image, Video } from 'design/components';

// Hooks
import { useResponsive } from 'design/hooks';
import { usePlay } from './use-play';

// Styles
import './styles.scss';

// Files
import { toFile } from 'color-swatches/files';

// Constants
import { CLASS_NAME as VIEW } from 'color-swatches/constants';

const CLASS_NAME = `${VIEW}__film`;

type Props = { id: string };

const Film: React.FunctionComponent<Props> = ({ id }) => {
  const { prefersReducedMotion } = useResponsive();
  const { data } = useQuery(Kicl_ColorSwatchDocument, {
    fetchPolicy: 'cache-first',
    variables: { id },
  });
  const still = data?.colorSwatch?.still;
  const video = data?.colorSwatch?.video;
  const ref = usePlay(video, data?.colorSwatch?.audio);

  if (!still) {
    return null;
  }

  const className = classNames(
    CLASS_NAME,
    'kicl-inset-0',
    'kicl-pointer-events-none',
    'kicl-position-absolute'
  );

  if (!video || prefersReducedMotion) {
    return <Image alt='' className={className} data={toFile(still)} />;
  }

  return (
    <Video
      aria-hidden
      autoPlay
      className={className}
      loop
      muted
      playsInline
      poster={toFile(still)}
      ref={ref}
      src={toFile(video)}
    />
  );
};

export { Film };
