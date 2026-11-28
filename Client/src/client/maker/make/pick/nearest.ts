// Helpers
import { distanceOf } from 'color-swatches/client/oklab';

type ColorSwatch = { hex?: string | null; id: string };

// The color swatch whose color looks closest to `hex`, measured in OKLab.
const nearestOf = (colorSwatches: ColorSwatch[], hex: string) => {
  return colorSwatches.reduce<{ distance: number; id: string } | null>(
    (closest, colorSwatch) => {
      if (!colorSwatch.hex) {
        return closest;
      }

      const distance = distanceOf(hex, colorSwatch.hex);

      return closest && closest.distance <= distance
        ? closest
        : { distance, id: colorSwatch.id };
    },
    null
  );
};

export { nearestOf };
