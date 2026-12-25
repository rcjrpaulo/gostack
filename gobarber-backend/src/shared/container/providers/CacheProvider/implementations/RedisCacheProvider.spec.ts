import Redis from 'ioredis';

import cacheConfig from '@config/cache';
import RedisCacheProvider from './RedisCacheProvider';

// Redis em memória, só com os comandos usados pelo provider
const mockStore = new Map<string, string>();

const mockRedisClient = {
  set: async (key: string, value: string) => {
    mockStore.set(key, value);
  },
  get: async (key: string) => mockStore.get(key) ?? null,
  del: async (key: string) => {
    mockStore.delete(key);
  },
  keys: async (pattern: string) =>
    [...mockStore.keys()].filter(key =>
      key.startsWith(pattern.replace('*', '')),
    ),
  pipeline: () => {
    const keysToDelete: string[] = [];

    return {
      del: (key: string) => keysToDelete.push(key),
      exec: async () => keysToDelete.forEach(key => mockStore.delete(key)),
    };
  },
};

jest.mock('ioredis', () => ({
  __esModule: true,
  default: jest.fn(() => mockRedisClient),
}));

let cacheProvider: RedisCacheProvider;

describe('RedisCacheProvider', () => {
  beforeEach(() => {
    mockStore.clear();

    cacheProvider = new RedisCacheProvider();
  });

  it('should connect to Redis with the cache config', () => {
    expect(Redis).toHaveBeenCalledWith(cacheConfig.config.redis);
  });

  it('should save a value as JSON and recover it', async () => {
    await cacheProvider.save('providers-list:user-id', [{ id: 'provider-id' }]);

    expect(mockStore.get('providers-list:user-id')).toBe(
      '[{"id":"provider-id"}]',
    );
    expect(await cacheProvider.recover('providers-list:user-id')).toEqual([
      { id: 'provider-id' },
    ]);
  });

  it('should recover null when the key does not exist', async () => {
    expect(await cacheProvider.recover('non-existing-key')).toBeNull();
  });

  it('should invalidate a key', async () => {
    await cacheProvider.save('providers-list:user-id', []);
    await cacheProvider.save('providers-list:other-user-id', []);

    await cacheProvider.invalidade('providers-list:user-id');

    expect(await cacheProvider.recover('providers-list:user-id')).toBeNull();
    expect(await cacheProvider.recover('providers-list:other-user-id')).toEqual(
      [],
    );
  });

  it('should invalidate every key of a prefix', async () => {
    await cacheProvider.save('providers-list:user-id', []);
    await cacheProvider.save('providers-list:other-user-id', []);
    await cacheProvider.save('provider-appointments:user-id:2020-5-20', []);

    await cacheProvider.invalidadePrefix('providers-list');

    expect(await cacheProvider.recover('providers-list:user-id')).toBeNull();
    expect(
      await cacheProvider.recover('providers-list:other-user-id'),
    ).toBeNull();
    expect(
      await cacheProvider.recover('provider-appointments:user-id:2020-5-20'),
    ).toEqual([]);
  });
});
