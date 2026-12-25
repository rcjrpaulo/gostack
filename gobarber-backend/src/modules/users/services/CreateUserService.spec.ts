import AppError from '@shared/errors/AppError';
import FakeCacheProvider from '@shared/container/providers/CacheProvider/fakes/FakeCacheProvider';
import FakeUsersRepository from '../repositories/fakes/FakeUsersRepository';
import FakeHashProvider from '../providers/HashProvider/fakes/FakeHashProvider';
import CreateUserService from './CreateUserService';

let fakeUsersrepository: FakeUsersRepository;
let fakeHashProvider: FakeHashProvider;
let fakeCacheProvider: FakeCacheProvider;
let createUserService: CreateUserService;

describe('CreateUser', () => {
  beforeEach(() => {
    fakeUsersrepository = new FakeUsersRepository();
    fakeHashProvider = new FakeHashProvider();
    fakeCacheProvider = new FakeCacheProvider();

    createUserService = new CreateUserService(
      fakeUsersrepository,
      fakeHashProvider,
      fakeCacheProvider,
    );
  });

  it('should be able to create a new user', async () => {
    const user = await createUserService.run({
      name: 'User Test',
      email: 'usertest@mail.com',
      password: '123456',
    });

    expect(user).toHaveProperty('id');
    expect(user.name).toBe('User Test');
    expect(user.email).toBe('usertest@mail.com');
    expect(await fakeUsersrepository.findByEmail('usertest@mail.com')).toBe(
      user,
    );
  });

  it('should store the hash of the password, not the password', async () => {
    jest
      .spyOn(fakeHashProvider, 'generateHash')
      .mockImplementation(async payload => `hashed:${payload}`);

    const user = await createUserService.run({
      name: 'User Test',
      email: 'usertest@mail.com',
      password: '123456',
    });

    expect(user.password).toBe('hashed:123456');
  });

  it('should not be able to create a new user with same email from another', async () => {
    await createUserService.run({
      name: 'User Test',
      email: 'usertest@mail.com',
      password: '123456',
    });

    await expect(
      createUserService.run({
        name: 'User Test',
        email: 'usertest@mail.com',
        password: '123456',
      }),
    ).rejects.toBeInstanceOf(AppError);

    await expect(
      createUserService.run({
        name: 'User Test',
        email: 'usertest@mail.com',
        password: '123456',
      }),
    ).rejects.toEqual(new AppError('Email address already used.'));
  });

  it('should invalidate the cached lists of providers', async () => {
    await fakeCacheProvider.save('providers-list:user-id', []);
    await fakeCacheProvider.save('provider-appointments:user-id:2020-5-20', []);

    await createUserService.run({
      name: 'User Test',
      email: 'usertest@mail.com',
      password: '123456',
    });

    expect(
      await fakeCacheProvider.recover('providers-list:user-id'),
    ).toBeNull();
    expect(
      await fakeCacheProvider.recover(
        'provider-appointments:user-id:2020-5-20',
      ),
    ).toEqual([]);
  });

  it('should wait for the cache invalidation before answering', async () => {
    jest
      .spyOn(fakeCacheProvider, 'invalidadePrefix')
      .mockRejectedValue(new Error('cache is down'));

    await expect(
      createUserService.run({
        name: 'User Test',
        email: 'usertest@mail.com',
        password: '123456',
      }),
    ).rejects.toThrow('cache is down');
  });
});
