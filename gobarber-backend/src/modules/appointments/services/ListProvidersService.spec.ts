import FakeUsersRepository from '@modules/users/repositories/fakes/FakeUsersRepository';
import FakeCacheProvider from '@shared/container/providers/CacheProvider/fakes/FakeCacheProvider';
import ListProvidersService from './ListProvidersService';

let fakeUsersRepository: FakeUsersRepository;
let fakeCacheProvider: FakeCacheProvider;
let listProvidersService: ListProvidersService;

describe('ListProviders', () => {
  beforeEach(() => {
    fakeUsersRepository = new FakeUsersRepository();
    fakeCacheProvider = new FakeCacheProvider();

    listProvidersService = new ListProvidersService(
      fakeUsersRepository,
      fakeCacheProvider,
    );
  });

  it('should be able to list the providers', async () => {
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

    const user3 = await fakeUsersRepository.create({
      name: 'User Test3',
      email: 'usertest3@mail.com',
      password: '123456',
    });

    const userLogged = await fakeUsersRepository.create({
      name: 'User Test4',
      email: 'usertest4@mail.com',
      password: '123456',
    });

    const providers = await listProvidersService.run({
      user_id: userLogged.id,
    });

    expect(providers).toEqual([user1, user2, user3]);
  });

  it('should cache the list per user, without passwords, and use the cache on the next call', async () => {
    const findAllProviders = jest.spyOn(
      fakeUsersRepository,
      'findAllProviders',
    );

    const provider = await fakeUsersRepository.create({
      name: 'User Test',
      email: 'usertest@mail.com',
      password: '123456',
    });

    const userLogged = await fakeUsersRepository.create({
      name: 'User Test 2',
      email: 'usertest2@mail.com',
      password: '123456',
    });

    await listProvidersService.run({ user_id: userLogged.id });

    const cached = await listProvidersService.run({ user_id: userLogged.id });

    expect(findAllProviders).toHaveBeenCalledTimes(1);
    expect(cached).toHaveLength(1);
    expect(cached[0].id).toBe(provider.id);
    expect(cached[0]).not.toHaveProperty('password');
    expect(
      await fakeCacheProvider.recover(`providers-list:${userLogged.id}`),
    ).toHaveLength(1);
    expect(
      await fakeCacheProvider.recover(`providers-list:${provider.id}`),
    ).toBeNull();
  });
});
