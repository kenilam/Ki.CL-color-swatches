import mongoose, { Schema, type Document, Types } from 'mongoose';

import {
  ColorSwatchSource,
  ColorSwatchStatus,
  type ColorSwatchStage,
  type ColorSwatchTone,
} from 'server/types.js';

const FOR_GOOD_MS = 99 * 365 * 24 * 60 * 60 * 1000;

export const ColorSwatchFailure = {
  Rejected: 'rejected',
  Unavailable: 'unavailable',
} as const;

export type ColorSwatchFailure =
  (typeof ColorSwatchFailure)[keyof typeof ColorSwatchFailure];

export interface IColorSwatch extends Document {
  _id: Types.ObjectId;
  ownerGUID: string | null;
  startedBy: string | null;
  source: ColorSwatchSource;
  status: ColorSwatchStatus;
  stage: ColorSwatchStage | null;
  hex: string | null;
  name: string | null;
  names: Map<string, string>;
  scene: string | null;
  motion: string | null;
  sound: string | null;
  tone: ColorSwatchTone | null;
  still: string | null;
  video: string | null;
  original: string | null;
  audio: boolean;
  failure: ColorSwatchFailure | null;
  example: boolean;
  startedAt: Date;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ColorSwatchSchema = new Schema<IColorSwatch>(
  {
    ownerGUID: { type: String, default: null },
    startedBy: { type: String, default: null },
    source: { type: String, required: true },
    status: { type: String, required: true },
    stage: { type: String, default: null },
    hex: { type: String, default: null },
    name: { type: String, default: null },
    names: {
      type: Map,
      of: String,
      default: () => {
        return new Map();
      },
    },
    scene: { type: String, default: null },
    motion: { type: String, default: null },
    sound: { type: String, default: null },
    tone: { type: Schema.Types.Mixed, default: null },
    still: { type: String, default: null },
    video: { type: String, default: null },
    // Gemini's film as it came, before it was encoded.
    original: { type: String, default: null },
    // The film has its own sound track.
    audio: { type: Boolean, default: false },
    failure: { type: String, default: null },
    example: { type: Boolean, default: false },
    startedAt: {
      type: Date,
      required: true,
      default: () => {
        return new Date();
      },
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => {
        return new Date(Date.now() + FOR_GOOD_MS);
      },
    },
  },
  {
    timestamps: true,
    collection: 'color_swatches',
  }
);

ColorSwatchSchema.index({ startedBy: 1, startedAt: -1 });
ColorSwatchSchema.index({ ownerGUID: 1, createdAt: -1 });
ColorSwatchSchema.index({ status: 1, startedAt: -1 });
ColorSwatchSchema.index(
  { startedBy: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: ColorSwatchStatus.Making,
      startedBy: { $type: 'string' },
    },
  }
);
ColorSwatchSchema.index(
  { hex: 1 },
  { unique: true, partialFilterExpression: { source: ColorSwatchSource.Pick } }
);
ColorSwatchSchema.index(
  { example: 1, createdAt: 1 },
  { partialFilterExpression: { example: true } }
);
ColorSwatchSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const ColorSwatches =
  (mongoose.models.ColorSwatches as mongoose.Model<IColorSwatch>) ||
  mongoose.model<IColorSwatch>('ColorSwatches', ColorSwatchSchema);
