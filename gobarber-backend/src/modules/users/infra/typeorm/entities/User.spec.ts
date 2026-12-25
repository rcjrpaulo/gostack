import { instanceToInstance } from 'class-transformer';

import User from './User';

describe('User', () => {
  it('should not have an avatar url without an avatar', () => {
    const user = new User();

    expect(user.getAvatarUrl()).toBeNull();
  });

  it('should build the avatar url from the API url', () => {
    const user = new User();

    user.avatar = 'avatar.jpg';

    expect(user.getAvatarUrl()).toBe(
      `${process.env.APP_API_URL}/files/avatar.jpg`,
    );
  });

  it('should hide the password and expose the avatar url when serialized', () => {
    const user = new User();

    Object.assign(user, {
      id: 'user-id',
      name: 'User Test',
      email: 'usertest@mail.com',
      password: '123456',
      avatar: 'avatar.jpg',
    });

    const serialized = JSON.parse(JSON.stringify(instanceToInstance(user)));

    expect(serialized).not.toHaveProperty('password');
    expect(serialized).toMatchObject({
      id: 'user-id',
      name: 'User Test',
      email: 'usertest@mail.com',
      avatar_url: `${process.env.APP_API_URL}/files/avatar.jpg`,
    });
  });
});
