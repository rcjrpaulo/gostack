import fs from 'fs';
import os from 'os';
import path from 'path';

import uploadConfig from '@config/upload';
import DiskStorageProvider from './DiskStorageProvider';

let tmpFolder: string;
let uploadsFolder: string;
let diskStorageProvider: DiskStorageProvider;

describe('DiskStorageProvider', () => {
  beforeEach(async () => {
    tmpFolder = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'gobarber-'));
    uploadsFolder = path.resolve(tmpFolder, 'uploads');

    jest.replaceProperty(uploadConfig, 'tmpFolder', tmpFolder);
    jest.replaceProperty(uploadConfig, 'uploadsFolder', uploadsFolder);

    diskStorageProvider = new DiskStorageProvider();
  });

  afterEach(async () => {
    jest.restoreAllMocks();

    await fs.promises.rm(tmpFolder, { recursive: true, force: true });
  });

  it('should move the file from the tmp folder to the uploads folder', async () => {
    await fs.promises.mkdir(uploadsFolder);
    await fs.promises.writeFile(path.resolve(tmpFolder, 'avatar.jpg'), 'img');

    const file = await diskStorageProvider.saveFile('avatar.jpg');

    expect(file).toBe('avatar.jpg');
    expect(fs.existsSync(path.resolve(tmpFolder, 'avatar.jpg'))).toBe(false);
    expect(
      await fs.promises.readFile(path.resolve(uploadsFolder, 'avatar.jpg'), {
        encoding: 'utf-8',
      }),
    ).toBe('img');
  });

  it('should create the uploads folder when it does not exist', async () => {
    await fs.promises.writeFile(path.resolve(tmpFolder, 'avatar.jpg'), 'img');

    await diskStorageProvider.saveFile('avatar.jpg');

    expect(fs.existsSync(path.resolve(uploadsFolder, 'avatar.jpg'))).toBe(true);
  });

  it('should delete a file from the uploads folder', async () => {
    await fs.promises.mkdir(uploadsFolder);
    await fs.promises.writeFile(
      path.resolve(uploadsFolder, 'avatar.jpg'),
      'img',
    );

    await diskStorageProvider.deleteFile('avatar.jpg');

    expect(fs.existsSync(path.resolve(uploadsFolder, 'avatar.jpg'))).toBe(
      false,
    );
  });

  it('should not fail when deleting a file that does not exist', async () => {
    await expect(
      diskStorageProvider.deleteFile('non-existing.jpg'),
    ).resolves.toBeUndefined();
  });
});
