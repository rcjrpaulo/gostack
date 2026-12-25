import { container } from 'tsyringe';

import '@shared/container';

import UsersRepository from '@modules/users/infra/typeorm/repositories/UsersRepository';
import UserTokensRepository from '@modules/users/infra/typeorm/repositories/UserTokensRepository';
import AppointmentsRepository from '@modules/appointments/infra/typeorm/repositories/AppointmentsRepository';
import NotificationsRepository from '@modules/notifications/infra/typeorm/repositories/NotificationsRepository';
import BCryptHashProvider from '@modules/users/providers/HashProvider/implementations/BCryptHashProvider';
import DiskStorageProvider from './providers/StorageProvider/implementations/DiskStorageProvider';
import HandlebarsMailTemplateProvider from './providers/MailTemplateProvider/implementations/HandlebarsMailTemplateProvider';
import EtherealMailProvider from './providers/MailProvider/implementations/EtherealMailProvider';
import RedisCacheProvider from './providers/CacheProvider/implementations/RedisCacheProvider';

jest.mock('@shared/infra/typeorm', () => ({
  dataSource: { getRepository: jest.fn() },
  mongoDataSource: { getMongoRepository: jest.fn() },
}));

jest.mock('ioredis');

jest.mock('@aws-sdk/client-sesv2', () => ({
  SESv2Client: jest.fn(),
  SendEmailCommand: jest.fn(),
}));

jest.mock('nodemailer', () => ({
  __esModule: true,
  default: {
    createTestAccount: jest.fn(async () => ({ smtp: {} })),
    createTransport: jest.fn(),
  },
}));

describe('container', () => {
  it.each([
    ['UsersRepository', UsersRepository],
    ['UserTokensRepository', UserTokensRepository],
    ['AppointmentsRepository', AppointmentsRepository],
    ['NotificationsRepository', NotificationsRepository],
    ['HashProvider', BCryptHashProvider],
    ['StorageProvider', DiskStorageProvider],
    ['MailTemplateProvider', HandlebarsMailTemplateProvider],
    ['CacheProvider', RedisCacheProvider],
    ['MailProvider', EtherealMailProvider],
  ])(
    'should resolve %s with a single instance of the real implementation',
    (token, implementation) => {
      const instance = container.resolve(token);

      expect(instance).toBeInstanceOf(implementation);
      expect(container.resolve(token)).toBe(instance);
    },
  );

  it('should send mails with Amazon SES when MAIL_DRIVER is ses', async () => {
    process.env.MAIL_DRIVER = 'ses';

    await jest.isolateModulesAsync(async () => {
      const tsyringe = await import('tsyringe');
      const { default: SesMailProvider } =
        await import('./providers/MailProvider/implementations/SesMailProvider');

      await import('@shared/container');

      expect(tsyringe.container.resolve('MailProvider')).toBeInstanceOf(
        SesMailProvider,
      );
    });

    delete process.env.MAIL_DRIVER;
  });
});
