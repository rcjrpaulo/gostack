import { dataSource } from '@shared/infra/typeorm';
import UserToken from '../entities/UserToken';
import UserTokensRepository from './UserTokensRepository';

const mockOrmRepository = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
};

jest.mock('@shared/infra/typeorm', () => ({
  dataSource: { getRepository: jest.fn(() => mockOrmRepository) },
}));

let userTokensRepository: UserTokensRepository;

describe('UserTokensRepository', () => {
  beforeEach(() => {
    userTokensRepository = new UserTokensRepository();
  });

  it('should use the user tokens table of the default connection', () => {
    expect(dataSource.getRepository).toHaveBeenCalledWith(UserToken);
  });

  it('should generate and save a token for the user', async () => {
    const userToken = new UserToken();

    mockOrmRepository.create.mockReturnValue(userToken);

    expect(await userTokensRepository.generate('user-id')).toBe(userToken);
    expect(mockOrmRepository.create).toHaveBeenCalledWith({
      user_id: 'user-id',
    });
    expect(mockOrmRepository.save).toHaveBeenCalledWith(userToken);
  });

  it('should find a user token by the token', async () => {
    const userToken = new UserToken();

    mockOrmRepository.findOne.mockResolvedValue(userToken);

    expect(await userTokensRepository.findByToken('token-id')).toBe(userToken);
    expect(mockOrmRepository.findOne).toHaveBeenCalledWith({
      where: { token: 'token-id' },
    });
  });

  it('should return undefined when the token is not found', async () => {
    mockOrmRepository.findOne.mockResolvedValue(null);

    expect(await userTokensRepository.findByToken('token-id')).toBeUndefined();
  });
});
