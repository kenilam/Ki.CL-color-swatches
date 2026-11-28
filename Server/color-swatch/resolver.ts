import { withFilter } from 'graphql-subscriptions';
import { mongo, Types } from 'mongoose';

import type { Context } from 'server/schema.js';
import { ColorSwatches } from 'server/models.js';
import * as errors from 'server/errors.js';
import { startingWith } from 'server/helpers/starting-with.js';
import { ColorSwatchSource, ColorSwatchStatus } from 'server/types.js';
import { nameFor } from './name.js';
import * as notify from './notify.js';
import { COLOR_SWATCH_UPDATED, colorSwatchPubSub } from './pubsub.js';
import { allowanceFor, assertWithinQuota } from './quota.js';
import { recoverStalled } from './recover.js';
import { toResult, type ColorSwatchResult } from './result.js';
import { pick, upload } from './start.js';
import { PickSchema, UploadSchema, validate } from './validation.js';

const EXAMPLES = 5;
const LIST = 500;

function requireOwner(context: Context): string {
  const owner = context.owner;
  if (!owner) {
    throw errors.Unauthenticated();
  }
  return owner;
}

// A second run for the same caller trips the one-at-a-time index.
function busyOnDuplicate(error: unknown): never {
  if (error instanceof mongo.MongoServerError && error.code === 11000) {
    throw errors.TooManyRequests({ reason: 'busy' });
  }
  throw error;
}

const resolvers = {
  ColorSwatch: {
    name: (colorSwatch: ColorSwatchResult) => {
      return nameFor(colorSwatch);
    },
    failure: (colorSwatch: ColorSwatchResult) => {
      return colorSwatch.failure ? colorSwatch.failure.toUpperCase() : null;
    },
    mine: (colorSwatch: ColorSwatchResult, _: unknown, context: Context) => {
      return (
        Boolean(colorSwatch.ownerGUID) &&
        colorSwatch.ownerGUID === context.owner
      );
    },
    tone: (colorSwatch: ColorSwatchResult) => {
      return colorSwatch.tone
        ? { ...colorSwatch.tone, id: colorSwatch.id }
        : null;
    },
  },
  Query: {
    colorSwatch: async (_: unknown, args: { id: string }, context: Context) => {
      requireOwner(context);

      if (!Types.ObjectId.isValid(args.id)) {
        return null;
      }

      await recoverStalled({ _id: args.id });

      const colorSwatch = await ColorSwatches.findById(args.id).lean();

      return colorSwatch ? toResult(colorSwatch) : null;
    },
    colorSwatchList: async (_: unknown, __: unknown, context: Context) => {
      requireOwner(context);

      const colorSwatches = await ColorSwatches.find({
        status: ColorSwatchStatus.Ready,
      })
        .sort({ startedAt: -1 })
        .limit(LIST)
        .lean();

      return colorSwatches.map(toResult);
    },
    colorSwatches: async (_: unknown, __: unknown, context: Context) => {
      const owner = requireOwner(context);

      await recoverStalled({ startedBy: owner });

      const colorSwatches = await ColorSwatches.find({ ownerGUID: owner })
        .sort({ createdAt: -1 })
        .lean();

      return colorSwatches.map(toResult);
    },
    colorSwatchPicks: async (_: unknown, __: unknown, context: Context) => {
      requireOwner(context);

      const picks = await ColorSwatches.find({
        source: ColorSwatchSource.Pick,
        status: { $ne: ColorSwatchStatus.Failed },
      })
        .sort({ createdAt: 1 })
        .lean();

      return picks.map(toResult);
    },
    colorSwatchExamples: async (_: unknown, __: unknown, context: Context) => {
      requireOwner(context);

      const examples = await ColorSwatches.find({
        example: true,
        status: ColorSwatchStatus.Ready,
      })
        .sort({ createdAt: 1 })
        .limit(EXAMPLES)
        .lean();

      return examples.map(toResult);
    },
    colorSwatchAllowance: async (_: unknown, __: unknown, context: Context) => {
      const owner = requireOwner(context);

      await recoverStalled({ startedBy: owner });

      return { ...(await allowanceFor(owner)), id: owner };
    },
  },
  Mutation: {
    colorSwatchUpload: async (_: unknown, args: unknown, context: Context) => {
      const owner = requireOwner(context);

      await recoverStalled({ startedBy: owner });
      await assertWithinQuota(owner);

      const { file } = validate(UploadSchema, args);
      const bytes = Buffer.from(file.data, 'base64');

      if (bytes.length === 0) {
        throw errors.BadUserInput({ reason: 'empty' });
      }

      return upload(owner, bytes).catch(busyOnDuplicate);
    },
    colorSwatchPick: async (_: unknown, args: unknown, context: Context) => {
      const owner = requireOwner(context);
      const { hex } = validate(PickSchema, args);

      await recoverStalled({ source: ColorSwatchSource.Pick, hex });

      const existing = await ColorSwatches.findOne({
        source: ColorSwatchSource.Pick,
        hex,
      }).lean();

      if (existing && existing.status !== ColorSwatchStatus.Failed) {
        if (existing.status === ColorSwatchStatus.Making) {
          await notify.join(owner, toResult(existing));
        }

        return toResult(existing);
      }

      requireOwner(context);

      return pick(owner, hex, existing?._id ?? null).catch(busyOnDuplicate);
    },
  },
  Subscription: {
    colorSwatchUpdated: {
      subscribe: (
        _parent: unknown,
        args: { id: string },
        context?: Context
      ) => {
        return startingWith(
          withFilter(
            (_parent, _args, context?: Context) => {
              if (!context) {
                throw errors.Unauthenticated();
              }
              requireOwner(context);
              return colorSwatchPubSub.asyncIterableIterator(
                COLOR_SWATCH_UPDATED
              );
            },
            (
              payload: { colorSwatchUpdated?: ColorSwatchResult } | undefined,
              variables: { id?: string } | undefined
            ) => {
              return Boolean(
                payload?.colorSwatchUpdated &&
                payload.colorSwatchUpdated.id === variables?.id
              );
            }
          )(undefined, args, context),
          async () => {
            const colorSwatch = Types.ObjectId.isValid(args.id)
              ? await ColorSwatches.findById(args.id).lean()
              : null;

            return colorSwatch
              ? [{ colorSwatchUpdated: toResult(colorSwatch) }]
              : [];
          }
        );
      },
    },
  },
};

export { resolvers };
