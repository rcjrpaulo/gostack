import FakeStorageProvider from './FakeStorageProvides';

describe('FakeStorageProvider', () => {
  it('should save and delete files like the real storage', async () => {
    const fakeStorageProvider = new FakeStorageProvider();

    expect(await fakeStorageProvider.saveFile('avatar.jpg')).toBe('avatar.jpg');
    expect(await fakeStorageProvider.saveFile('avatar2.jpg')).toBe(
      'avatar2.jpg',
    );

    await expect(
      fakeStorageProvider.deleteFile('avatar.jpg'),
    ).resolves.toBeUndefined();
  });
});
