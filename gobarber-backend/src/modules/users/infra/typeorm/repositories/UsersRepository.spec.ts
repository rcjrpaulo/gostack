import { Not } from 'typeorm';

import { dataSource } from '@shared/infra/typeorm';
import User from '../entities/User';
import UsersRepository from './UsersRepository';

const mockOrmRepository = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOneBy: jest.fn(),
};

jest.mock('@shared/infra/typeorm', () => ({
  dataSource: { getRepository: jest.fn(() => mockOrmRepository) },
}));

let usersRepository: UsersRepository;

describe('UsersRepository', () => {
  beforeEach(() => {
    usersRepository = new UsersRepository();
  });

  it('should use the users table of the default connection', () => {
    expect(dataSource.getRepository).toHaveBeenCalledWith(User);
  });

  it('should list every user except the given one', async () => {
    const users = [new User()];

    mockOrmRepository.find.mockResolvedValue(users);

    expect(
      await usersRepository.findAllProviders({ except_user_id: 'user-id' }),
    ).toBe(users);
    expect(mockOrmRepository.find).toHaveBeenCalledWith({
      where: { id: Not('user-id') },
    });
  });

  it('should list every user when no user is excluded', async () => {
    const users = [new User(), new User()];

    mockOrmRepository.find.mockResolvedValue(users);

    expect(await usersRepository.findAllProviders({})).toBe(users);
    expect(mockOrmRepository.find).toHaveBeenCalledWith();
  });

  it('should find a user by id', async () => {
    const user = new User();

    mockOrmRepository.findOneBy.mockResolvedValue(user);

    expect(await usersRepository.findById('user-id')).toBe(user);
    expect(mockOrmRepository.findOneBy).toHaveBeenCalledWith({ id: 'user-id' });
  });

  it('should find a user by email', async () => {
    const user = new User();

    mockOrmRepository.findOneBy.mockResolvedValue(user);

    expect(await usersRepository.findByEmail('usertest@mail.com')).toBe(user);
    expect(mockOrmRepository.findOneBy).toHaveBeenCalledWith({
      email: 'usertest@mail.com',
    });
  });

  it('should return undefined when the user is not found', async () => {
    mockOrmRepository.findOneBy.mockResolvedValue(null);

    expect(await usersRepository.findById('user-id')).toBeUndefined();
    expect(
      await usersRepository.findByEmail('usertest@mail.com'),
    ).toBeUndefined();
  });

  it('should create and save a user', async () => {
    const userData = {
      name: 'User Test',
      email: 'usertest@mail.com',
      password: '123456',
    };
    const user = new User();

    mockOrmRepository.create.mockReturnValue(user);

    expect(await usersRepository.create(userData)).toBe(user);
    expect(mockOrmRepository.create).toHaveBeenCalledWith(userData);
    expect(mockOrmRepository.save).toHaveBeenCalledWith(user);
  });

  it('should save a user', async () => {
    const user = new User();

    mockOrmRepository.save.mockResolvedValue(user);

    expect(await usersRepository.save(user)).toBe(user);
    expect(mockOrmRepository.save).toHaveBeenCalledWith(user);
  });
});
