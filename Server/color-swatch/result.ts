import type { IColorSwatch } from '@/models.js';

type LeanColorSwatch = Pick<
  IColorSwatch,
  | '_id'
  | 'ownerGUID'
  | 'startedBy'
  | 'source'
  | 'status'
  | 'stage'
  | 'hex'
  | 'name'
  | 'tone'
  | 'still'
  | 'video'
  | 'audio'
  | 'failure'
  | 'createdAt'
  | 'updatedAt'
> & {
  // A lean read gives the map as a plain object.
  names?: Map<string, string> | Record<string, string>;
};

export type ColorSwatchResult = ReturnType<typeof toResult>;

export function toResult(colorSwatch: LeanColorSwatch) {
  return {
    id: String(colorSwatch._id),
    ownerGUID: colorSwatch.ownerGUID,
    startedBy: colorSwatch.startedBy,
    source: colorSwatch.source,
    status: colorSwatch.status,
    stage: colorSwatch.stage,
    hex: colorSwatch.hex,
    name: colorSwatch.name,
    names:
      colorSwatch.names instanceof Map
        ? Object.fromEntries(colorSwatch.names)
        : (colorSwatch.names ?? {}),
    tone: colorSwatch.tone,
    still: colorSwatch.still,
    video: colorSwatch.video,
    // Color color swatches made before films kept their sound have none.
    audio: colorSwatch.audio ?? false,
    failure: colorSwatch.failure,
    createdAt: colorSwatch.createdAt,
    updatedAt: colorSwatch.updatedAt,
  };
}
