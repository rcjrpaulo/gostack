import { Request, Response, NextFunction } from 'express';
import { createClient } from 'redis';
import { RateLimiterRedis } from 'rate-limiter-flexible';

import AppError from '@shared/errors/AppError';

const redisClient = createClient({
  socket: {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT || 6379),
  },
  password: process.env.REDIS_PASS || undefined,
});

redisClient.on('error', console.error);
void redisClient.connect();

const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  useRedisPackage: true,
  keyPrefix: 'ratelimit',
  points: 5, // 5 requests
  duration: 1, // per 1 second by IP
});

export default async (
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await rateLimiter.consume(request.ip || '');

    return next();
  } catch {
    throw new AppError('Too many requests', 429);
  }
};
