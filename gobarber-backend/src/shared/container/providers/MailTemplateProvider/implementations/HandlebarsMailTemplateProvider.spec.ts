import path from 'path';

import HandlebarsMailTemplateProvider from './HandlebarsMailTemplateProvider';

describe('HandlebarsMailTemplateProvider', () => {
  it('should fill the forgot password template with the variables', async () => {
    const mailTemplateProvider = new HandlebarsMailTemplateProvider();

    const html = await mailTemplateProvider.parse({
      file: path.resolve(
        __dirname,
        '..',
        '..',
        '..',
        '..',
        '..',
        'modules',
        'users',
        'templates',
        'forgot_password.hbs',
      ),
      variables: {
        name: 'User Test',
        link: 'http://localhost:3000/reset-password?token=token-id',
      },
    });

    expect(html).toContain('Olá, User Test');
    expect(html).toContain(
      '<a href="http://localhost:3000/reset-password?token&#x3D;token-id"',
    );
    expect(html).not.toContain('{{');
  });
});
