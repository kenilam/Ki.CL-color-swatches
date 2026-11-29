import { ColorSwatches } from '@/models.js';
import * as errors from '@/errors.js';
import { ColorSwatchStatus } from '@/types.js';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function envNumber(name: string, fallback: number): number {
  const value = Number(process.env[name] || fallback);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

export async function allowanceFor(startedBy: string) {
  const now = Date.now();
  const dayAgo = new Date(now - DAY_MS);
  const hourAgo = new Date(now - HOUR_MS);
  const limit = envNumber('COLOR_SWATCH_DAILY_LIMIT_PER_USER', 3);

  const [busy, last, runs, everyone, recent] = await Promise.all([
    ColorSwatches.exists({ startedBy, status: ColorSwatchStatus.Making }),
    ColorSwatches.findOne({ startedBy })
      .sort({ startedAt: -1 })
      .select('startedAt')
      .lean(),
    ColorSwatches.countDocuments({ startedBy, startedAt: { $gte: dayAgo } }),
    ColorSwatches.countDocuments({
      startedBy: { $type: 'string' },
      startedAt: { $gte: dayAgo },
    }),
    ColorSwatches.distinct('startedBy', { startedAt: { $gte: hourAgo } }),
  ]);

  const pauseEnds =
    (last?.startedAt.getTime() ?? 0) +
    envNumber('COLOR_SWATCH_MIN_INTERVAL_SECONDS', 30) * 1000;

  const closed =
    everyone >= envNumber('COLOR_SWATCH_DAILY_LIMIT_GLOBAL', 20) ||
    (!recent.includes(startedBy) &&
      recent.length >= envNumber('COLOR_SWATCH_HOURLY_USERS', 10));

  return {
    remaining: closed ? 0 : Math.max(0, limit - runs),
    limit,
    nextAllowedAt: pauseEnds > now ? new Date(pauseEnds) : null,
    busy: Boolean(busy),
  };
}

export async function assertWithinQuota(startedBy: string): Promise<void> {
  const allowance = await allowanceFor(startedBy);

  if (allowance.busy) {
    throw errors.TooManyRequests({ reason: 'busy' });
  }

  if (allowance.nextAllowedAt) {
    throw errors.TooManyRequests({ reason: 'too_soon' });
  }

  if (allowance.remaining <= 0) {
    throw errors.TooManyRequests({ reason: 'limit' });
  }
}
