import { QueryFailedError } from 'typeorm';

import AppError from '@shared/errors/AppError';
import { dataSource } from '@shared/infra/typeorm';
import Appointment from '../entities/Appointment';
import AppointmentsRepository from './AppointmentsRepository';

const mockOrmRepository = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
};

jest.mock('@shared/infra/typeorm', () => ({
  dataSource: { getRepository: jest.fn(() => mockOrmRepository) },
}));

let appointmentsRepository: AppointmentsRepository;

describe('AppointmentsRepository', () => {
  beforeEach(() => {
    appointmentsRepository = new AppointmentsRepository();
  });

  it('should use the appointments table of the default connection', () => {
    expect(dataSource.getRepository).toHaveBeenCalledWith(Appointment);
  });

  it('should create and save an appointment', async () => {
    const appointmentData = {
      provider_id: 'provider-id',
      user_id: 'user-id',
      date: new Date(2020, 4, 20, 8),
    };
    const appointment = new Appointment();

    mockOrmRepository.create.mockReturnValue(appointment);

    expect(await appointmentsRepository.create(appointmentData)).toBe(
      appointment,
    );
    expect(mockOrmRepository.create).toHaveBeenCalledWith(appointmentData);
    expect(mockOrmRepository.save).toHaveBeenCalledWith(appointment);
  });

  it('should tell the hour is booked when someone else saved it first', async () => {
    mockOrmRepository.save.mockRejectedValueOnce(
      new QueryFailedError(
        'INSERT',
        [],
        Object.assign(new Error(), { code: '23505' }),
      ),
    );

    await expect(
      appointmentsRepository.create({
        provider_id: 'provider-id',
        user_id: 'user-id',
        date: new Date(2020, 4, 20, 8),
      }),
    ).rejects.toEqual(new AppError('This appointment is already booked'));
  });

  it('should not hide other database errors', async () => {
    const error = new QueryFailedError(
      'INSERT',
      [],
      Object.assign(new Error(), { code: '23503' }),
    );

    mockOrmRepository.save.mockRejectedValueOnce(error);

    await expect(
      appointmentsRepository.create({
        provider_id: 'provider-id',
        user_id: 'user-id',
        date: new Date(2020, 4, 20, 8),
      }),
    ).rejects.toBe(error);
  });

  it('should find the appointment of a provider by date', async () => {
    const date = new Date(2020, 4, 20, 8);
    const appointment = new Appointment();

    mockOrmRepository.findOne.mockResolvedValue(appointment);

    expect(await appointmentsRepository.findByDate(date, 'provider-id')).toBe(
      appointment,
    );
    expect(mockOrmRepository.findOne).toHaveBeenCalledWith({
      where: { date, provider_id: 'provider-id' },
    });
  });

  it('should return undefined when there is no appointment on the date', async () => {
    mockOrmRepository.findOne.mockResolvedValue(null);

    expect(
      await appointmentsRepository.findByDate(new Date(), 'provider-id'),
    ).toBeUndefined();
  });

  it('should find the appointments of a provider in a month', async () => {
    const appointments = [new Appointment()];

    mockOrmRepository.find.mockResolvedValue(appointments);

    expect(
      await appointmentsRepository.findAllInMonthFromProvider({
        provider_id: 'provider-id',
        month: 5,
        year: 2020,
      }),
    ).toBe(appointments);

    const [{ where }] = mockOrmRepository.find.mock.calls[0];

    expect(where.provider_id).toBe('provider-id');
    expect(where.date.getSql('date')).toBe(
      "to_char(date, 'MM-YYYY') = '05-2020'",
    );
  });

  it('should find the appointments of a provider in a day', async () => {
    const appointments = [new Appointment()];

    mockOrmRepository.find.mockResolvedValue(appointments);

    expect(
      await appointmentsRepository.findAllInDayFromProvider({
        provider_id: 'provider-id',
        day: 7,
        month: 5,
        year: 2020,
      }),
    ).toBe(appointments);

    const [{ where, relations }] = mockOrmRepository.find.mock.calls[0];

    expect(where.provider_id).toBe('provider-id');
    expect(where.date.getSql('date')).toBe(
      "to_char(date, 'DD-MM-YYYY') = '07-05-2020'",
    );
    expect(relations).toEqual({});
  });

  it('should load the asked relations of the appointments in a day', async () => {
    mockOrmRepository.find.mockResolvedValue([]);

    await appointmentsRepository.findAllInDayFromProvider({
      provider_id: 'provider-id',
      day: 20,
      month: 12,
      year: 2020,
      relations: ['user'],
    });

    const [{ where, relations }] = mockOrmRepository.find.mock.calls[0];

    expect(where.date.getSql('date')).toBe(
      "to_char(date, 'DD-MM-YYYY') = '20-12-2020'",
    );
    expect(relations).toEqual({ user: true });
  });
});
