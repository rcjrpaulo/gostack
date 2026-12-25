import FakeMailTemplateProvider from './FakeMailTemplateProvider';

describe('FakeMailTemplateProvider', () => {
  it('should return a fixed mail content', async () => {
    const fakeMailTemplateProvider = new FakeMailTemplateProvider();

    expect(await fakeMailTemplateProvider.parse()).toBe('Mail content');
  });
});
