import FakeUsersRepository from './FakeUsersRepository';

describe('FakeUsersRepository', () => {
  it('should list every user when no user is excluded', async () => {
    const fakeUsersRepository = new FakeUsersRepository();

    const user1 = await fakeUsersRepository.create({
      name: 'User Test',
      email: 'usertest@mail.com',
      password: '123456',
    });

    const user2 = await fakeUsersRepository.create({
      name: 'User Test 2',
      email: 'usertest2@mail.com',
      password: '123456',
    });

    expect(await fakeUsersRepository.findAllProviders({})).toEqual([
      user1,
      user2,
    ]);
    expect(
      await fakeUsersRepository.findAllProviders({ except_user_id: user1.id }),
    ).toEqual([user2]);
  });
});
