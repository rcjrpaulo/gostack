import { Request, Response } from 'express';
import request from 'supertest';
import { createClient } from 'redis';
import { RateLimiterRedis } from 'rate-limiter-flexible';

import AppError from '@shared/errors/AppError';
import app from '../app';
import rateLimiter from './rateLimiter';

// O limite roda em memória (mesma regra do RateLimiterRedis, sem precisar do Redis)
jest.mock('redis', () => ({
  createClient: jest.fn(() => ({ on: jest.fn(), connect: jest.fn() })),
}));

jest.mock('rate-limiter-flexible', () => {
  const { RateLimiterMemory } = jest.requireActual('rate-limiter-flexible');

  return {
    RateLimiterRedis: jest.fn(options => new RateLimiterMemory(options)),
  };
});

jest.mock('@shared/infra/typeorm', () => ({
  dataSource: { getRepository: jest.fn() },
  mongoDataSource: { getMongoRepository: jest.fn() },
}));

jest.mock('ioredis');

jest.mock('nodemailer', () => ({
  __esModule: true,
  default: {
    createTestAccount: jest.fn(async () => ({ smtp: {} })),
    createTransport: jest.fn(),
  },
}));

// chamadas feitas quando o middleware foi carregado
const [[redisOptions]] = jest.mocked(createClient).mock.calls;
const [{ value: redisClient }] = jest.mocked(createClient).mock.results;
const [[rateLimiterOptions]] = jest.mocked(RateLimiterRedis).mock.calls;
const redisConnectCalls = [...redisClient.connect.mock.calls];
const redisOnCalls = [...redisClient.on.mock.calls];

const consume = async (ip?: string): Promise<jest.Mock> => {
  const next = jest.fn();

  await rateLimiter({ ip } as Request, {} as Response, next);

  return next;
};

describe('rateLimiter', () => {
  beforeEach(() => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] });
  });

  afterEach(() => {
    // zera as contagens que ficaram na janela de 1 segundo
    jest.advanceTimersByTime(1000);
    jest.useRealTimers();
  });

  it('should connect to the Redis of the environment', () => {
    expect(redisOptions).toEqual({
      socket: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT),
      },
      password: undefined,
    });
    expect(redisConnectCalls).toHaveLength(1);
    expect(redisOnCalls).toEqual([['error', console.error]]);
  });

  it('should use the Redis password when there is one', async () => {
    process.env.REDIS_PASS = 'redis-pass';

    await jest.isolateModulesAsync(async () => {
      const redis = await import('redis');

      await import('./rateLimiter');

      expect(redis.createClient).toHaveBeenCalledWith(
        expect.objectContaining({ password: 'redis-pass' }),
      );
    });

    delete process.env.REDIS_PASS;
  });

  it('should use the default Redis port when the environment has none', async () => {
    const port = process.env.REDIS_PORT;
    delete process.env.REDIS_PORT;

    await jest.isolateModulesAsync(async () => {
      const redis = await import('redis');
      const { default: cacheConfig } = await import('@config/cache');

      await import('./rateLimiter');

      expect(redis.createClient).toHaveBeenCalledWith(
        expect.objectContaining({
          socket: { host: process.env.REDIS_HOST, port: 6379 },
        }),
      );
      expect(cacheConfig.config.redis.port).toBe(6379);
    });

    process.env.REDIS_PORT = port;
  });

  it('should limit to 5 requests per second, stored in Redis', () => {
    expect(rateLimiterOptions).toEqual({
      storeClient: redisClient,
      useRedisPackage: true,
      keyPrefix: 'ratelimit',
      points: 5,
      duration: 1,
    });
  });

  it('should allow 5 requests of the same IP in one second and block the next ones', async () => {
    for (let index = 0; index < 5; index += 1) {
      const next = await consume('10.0.0.1');

      expect(next).toHaveBeenCalledTimes(1);
    }

    await expect(consume('10.0.0.1')).rejects.toEqual(
      new AppError('Too many requests', 429),
    );
    await expect(consume('10.0.0.1')).rejects.toBeInstanceOf(AppError);
  });

  it('should count each IP separately', async () => {
    for (let index = 0; index < 5; index += 1) {
      await consume('10.0.0.1');
    }

    const next = await consume('10.0.0.2');

    await expect(consume('10.0.0.1')).rejects.toBeInstanceOf(AppError);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('should allow the IP again after one second', async () => {
    for (let index = 0; index < 5; index += 1) {
      await consume('10.0.0.1');
    }

    await expect(consume('10.0.0.1')).rejects.toBeInstanceOf(AppError);

    jest.advanceTimersByTime(1000);

    const next = await consume('10.0.0.1');

    expect(next).toHaveBeenCalledTimes(1);
  });

  it('should also limit requests without a known IP', async () => {
    for (let index = 0; index < 5; index += 1) {
      const next = await consume(undefined);

      expect(next).toHaveBeenCalledTimes(1);
    }

    await expect(consume(undefined)).rejects.toBeInstanceOf(AppError);
  });

  it('should answer 429 on the API after 5 requests in one second', async () => {
    const statuses: number[] = [];

    for (let index = 0; index < 5; index += 1) {
      const response = await request(app).get('/profile');

      statuses.push(response.status);
    }

    const blocked = await request(app).get('/profile');

    // as 5 primeiras passam pelo limite e param na autenticação (401)
    expect(statuses).toEqual([401, 401, 401, 401, 401]);
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      status: 'error',
      message: 'Too many requests',
    });
  });
});
