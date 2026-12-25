import BCryptHashProvider from './BCryptHashProvider';

describe('BCryptHashProvider', () => {
  it('should generate a hash different from the payload', async () => {
    const hashProvider = new BCryptHashProvider();

    const hashed = await hashProvider.generateHash('123456');

    expect(hashed).not.toBe('123456');
    expect(hashed).toMatch(/^\$2[aby]\$08\$/);
  });

  it('should compare a payload with its hash', async () => {
    const hashProvider = new BCryptHashProvider();

    const hashed = await hashProvider.generateHash('123456');

    expect(await hashProvider.compareHash('123456', hashed)).toBe(true);
    expect(await hashProvider.compareHash('654321', hashed)).toBe(false);
  });
});
