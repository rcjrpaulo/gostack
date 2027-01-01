import nodemailer, { TestAccount, Transporter } from 'nodemailer';

import FakeMailTemplateProvider from '../../MailTemplateProvider/fakes/FakeMailTemplateProvider';
import EtherealMailProvider from './EtherealMailProvider';

jest.mock('nodemailer', () => ({
  __esModule: true,
  default: {
    createTestAccount: jest.fn(),
    createTransport: jest.fn(),
    getTestMessageUrl: jest.fn(),
  },
}));

const mockedNodemailer = jest.mocked(nodemailer);
const sendMail = jest.fn();

const templateData = {
  file: 'forgot_password.hbs',
  variables: { name: 'User Test' },
};

const createProvider = async (): Promise<EtherealMailProvider> => {
  const mailProvider = new EtherealMailProvider(new FakeMailTemplateProvider());

  // the test account is created in the background by the constructor
  await new Promise(resolve => {
    setImmediate(resolve);
  });

  return mailProvider;
};

describe('EtherealMailProvider', () => {
  beforeEach(() => {
    mockedNodemailer.createTestAccount.mockResolvedValue({
      user: 'ethereal-user',
      pass: 'ethereal-pass',
      smtp: { host: 'smtp.ethereal.email', port: 587, secure: false },
    } as TestAccount);

    mockedNodemailer.createTransport.mockReturnValue({
      sendMail,
    } as unknown as Transporter);

    mockedNodemailer.getTestMessageUrl.mockReturnValue('http://preview.url');

    sendMail.mockResolvedValue({ messageId: 'message-id' });

    jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create the transport with the Ethereal test account', async () => {
    await createProvider();

    expect(mockedNodemailer.createTransport).toHaveBeenCalledWith({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: 'ethereal-user',
        pass: 'ethereal-pass',
      },
    });
  });

  it('should send the mail with the parsed template and the default sender', async () => {
    const mailProvider = await createProvider();

    await mailProvider.sendMail({
      to: { name: 'User Test', email: 'usertest@mail.com' },
      subject: 'Subject',
      templateData,
    });

    expect(sendMail).toHaveBeenCalledWith({
      from: {
        name: 'Equipe GoBarber',
        address: 'equipe@gobarber.com.br',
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
    const mailProvider = await createProvider();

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

  it('should log the message id and the preview url', async () => {
    const mailProvider = await createProvider();

    await mailProvider.sendMail({
      to: { name: 'User Test', email: 'usertest@mail.com' },
      subject: 'Subject',
      templateData,
    });

    expect(console.log).toHaveBeenCalledWith('Message sent: %s', 'message-id');
    expect(console.log).toHaveBeenCalledWith(
      'Preview URL: %s',
      'http://preview.url',
    );
  });
});
