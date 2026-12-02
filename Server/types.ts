const values = <T extends Record<string, string>>(map: T) => {
  return map;
};

export const ColorSwatchSource = values({
  Pick: 'PICK',
  Upload: 'UPLOAD',
} as const);
export type ColorSwatchSource =
  (typeof ColorSwatchSource)[keyof typeof ColorSwatchSource];

export const ColorSwatchStatus = values({
  Making: 'MAKING',
  Ready: 'READY',
  Failed: 'FAILED',
} as const);
export type ColorSwatchStatus =
  (typeof ColorSwatchStatus)[keyof typeof ColorSwatchStatus];

export const ColorSwatchStage = values({
  Naming: 'NAMING',
  Drawing: 'DRAWING',
  Animating: 'ANIMATING',
  Encoding: 'ENCODING',
} as const);
export type ColorSwatchStage =
  (typeof ColorSwatchStage)[keyof typeof ColorSwatchStage];

export const ColorSwatchMode = values({
  Major: 'MAJOR',
  Minor: 'MINOR',
  Lydian: 'LYDIAN',
  Dorian: 'DORIAN',
  Phrygian: 'PHRYGIAN',
  Mixolydian: 'MIXOLYDIAN',
} as const);
export type ColorSwatchMode =
  (typeof ColorSwatchMode)[keyof typeof ColorSwatchMode];

export const ColorSwatchTimbre = values({
  Pad: 'PAD',
  Glass: 'GLASS',
  Bell: 'BELL',
  Drone: 'DRONE',
  Air: 'AIR',
} as const);
export type ColorSwatchTimbre =
  (typeof ColorSwatchTimbre)[keyof typeof ColorSwatchTimbre];

export interface ColorSwatchTone {
  root: number;
  mode: ColorSwatchMode;
  timbre: ColorSwatchTimbre;
  brightness: number;
  movement: number;
  density: number;
}
