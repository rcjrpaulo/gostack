import nodemailer, { Transporter } from 'nodemailer';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

import mailConfig from '@config/mail';

import FakeMailTemplateProvider from '../../MailTemplateProvider/fakes/FakeMailTemplateProvider';
import SesMailProvider from './SesMailProvider';

jest.mock('nodemailer', () => ({
  __esModule: true,
  default: {
    createTransport: jest.fn(),
  },
}));

jest.mock('@aws-sdk/client-sesv2', () => ({
  SESv2Client: jest.fn(),
  SendEmailCommand: jest.fn(),
}));

const mockedNodemailer = jest.mocked(nodemailer);
const sendMail = jest.fn();

const templateData = {
  file: 'forgot_password.hbs',
  variables: { name: 'User Test' },
};

describe('SesMailProvider', () => {
  beforeEach(() => {
    mockedNodemailer.createTransport.mockReturnValue({
      sendMail,
    } as unknown as Transporter);
  });

  it('should create the transport with the Amazon SES client', () => {
    const mailProvider = new SesMailProvider(new FakeMailTemplateProvider());

    expect(mailProvider).toBeInstanceOf(SesMailProvider);
    expect(SESv2Client).toHaveBeenCalledTimes(1);
    expect(mockedNodemailer.createTransport).toHaveBeenCalledWith({
      SES: {
        sesClient: expect.any(SESv2Client),
        SendEmailCommand,
      },
    });
  });

  it('should send the mail with the parsed template and the default sender', async () => {
    const mailProvider = new SesMailProvider(new FakeMailTemplateProvider());

    await mailProvider.sendMail({
      to: { name: 'User Test', email: 'usertest@mail.com' },
      subject: 'Subject',
      templateData,
    });

    expect(sendMail).toHaveBeenCalledWith({
      from: {
        name: mailConfig.defaults.from.name,
        address: mailConfig.defaults.from.email,
      },
      to: {
        name: 'User Test',
        address: 'usertest@mail.com',
      },
      subject: 'Subject',
      html: 'Mail content',
    });
  });

  it('should be able to send the mail with another sender', async () => {
    const mailProvider = new SesMailProvider(new FakeMailTemplateProvider());

    await mailProvider.sendMail({
      to: { name: 'User Test', email: 'usertest@mail.com' },
      from: { name: 'Other Sender', email: 'other@mail.com' },
      subject: 'Subject',
      templateData,
    });

    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: {
          name: 'Other Sender',
          address: 'other@mail.com',
        },
      }),
    );
  });
});
