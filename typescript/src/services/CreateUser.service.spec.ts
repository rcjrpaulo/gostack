import createUser from './CreateUser.service';

describe('createUser', () => {
  it('should return the user with the given data', () => {
    const user = createUser({
      name: 'User Test',
      email: 'usertest@mail.com',
      password: '123456',
      techs: ['NodeJS', { title: 'Javascript', experience: 32 }],
    });

    expect(user).toEqual({
      name: 'User Test',
      email: 'usertest@mail.com',
      password: '123456',
      techs: ['NodeJS', { title: 'Javascript', experience: 32 }],
    });
  });

  it('should use an empty name when the name is not given', () => {
    const user = createUser({
      email: 'usertest@mail.com',
      password: '123456',
      techs: [],
    });

    expect(user.name).toBe('');
  });
});
