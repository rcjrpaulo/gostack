import { mongoDataSource } from '@shared/infra/typeorm';
import Notification from '../schemas/Notification';
import NotificationsRepository from './NotificationsRepository';

const mockOrmRepository = {
  create: jest.fn(),
  save: jest.fn(),
};

jest.mock('@shared/infra/typeorm', () => ({
  mongoDataSource: { getMongoRepository: jest.fn(() => mockOrmRepository) },
}));

describe('NotificationsRepository', () => {
  it('should use the notifications collection of the MongoDB connection', () => {
    const notificationsRepository = new NotificationsRepository();

    expect(notificationsRepository).toBeInstanceOf(NotificationsRepository);
    expect(mongoDataSource.getMongoRepository).toHaveBeenCalledWith(
      Notification,
    );
  });

  it('should create and save a notification', async () => {
    const notificationsRepository = new NotificationsRepository();
    const notificationData = {
      content: 'Novo agendamento para dia 20/05/2020 às 08:00h',
      recipient_id: 'provider-id',
    };
    const notification = new Notification();

    mockOrmRepository.create.mockReturnValue(notification);

    expect(await notificationsRepository.create(notificationData)).toBe(
      notification,
    );
    expect(mockOrmRepository.create).toHaveBeenCalledWith(notificationData);
    expect(mockOrmRepository.save).toHaveBeenCalledWith(notification);
  });
});
