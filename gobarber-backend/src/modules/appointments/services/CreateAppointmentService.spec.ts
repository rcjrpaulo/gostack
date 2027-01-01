import AppError from '@shared/errors/AppError';
import FakeNotificationsRepository from '@modules/notifications/repositories/fakes/FakeNotificationsRepository';
import FakeCacheProvider from '@shared/container/providers/CacheProvider/fakes/FakeCacheProvider';
import FakeAppointmentsRepository from '../repositories/fakes/FakeAppointmentsRepository';
import CreateAppointmentService from './CreateAppointmentService';

let fakeAppointmentsRepository: FakeAppointmentsRepository;
let fakeNotificationsRepository: FakeNotificationsRepository;
let fakeCacheProvider: FakeCacheProvider;

let createAppointment: CreateAppointmentService;

describe('CreateAppointment', () => {
  beforeEach(() => {
    fakeAppointmentsRepository = new FakeAppointmentsRepository();
    fakeNotificationsRepository = new FakeNotificationsRepository();
    fakeCacheProvider = new FakeCacheProvider();

    createAppointment = new CreateAppointmentService(
      fakeAppointmentsRepository,
      fakeNotificationsRepository,
      fakeCacheProvider,
    );

    // "Now" is always 2020-05-10 at 12:00
    jest
      .spyOn(Date, 'now')
      .mockImplementation(() => new Date(2020, 4, 10, 12).getTime());
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be able to create a new appointment', async () => {
    const appointment = await createAppointment.run({
      date: new Date(2020, 4, 10, 13),
      user_id: 'user-id',
      provider_id: 'provider-id',
    });

    expect(appointment).toHaveProperty('id');
    expect(appointment.provider_id).toBe('provider-id');
    expect(appointment.user_id).toBe('user-id');
    expect(appointment.date).toEqual(new Date(2020, 4, 10, 13));
  });

  it('should round the appointment to the start of the hour', async () => {
    const appointment = await createAppointment.run({
      date: new Date(2020, 4, 10, 13, 35, 20),
      user_id: 'user-id',
      provider_id: 'provider-id',
    });

    expect(appointment.date).toEqual(new Date(2020, 4, 10, 13, 0, 0));
  });

  it('should not be able to create two appointments on the same time', async () => {
    const date = new Date(2020, 4, 10, 14);

    await createAppointment.run({
      date,
      user_id: 'user-id',
      provider_id: 'provider-id',
    });

    await expect(
      createAppointment.run({
        date: new Date(2020, 4, 10, 14, 30),
        user_id: 'other-user-id',
        provider_id: 'provider-id',
      }),
    ).rejects.toEqual(new AppError('This appointment is already booked'));
  });

  it('should be able to create appointments on the same time with different providers', async () => {
    const date = new Date(2020, 4, 10, 14);

    await createAppointment.run({
      date,
      user_id: 'user-id',
      provider_id: 'provider-id',
    });

    const appointment = await createAppointment.run({
      date,
      user_id: 'user-id',
      provider_id: 'other-provider-id',
    });

    expect(appointment.provider_id).toBe('other-provider-id');
  });

  it('should not be able to create an appointment on a past date', async () => {
    await expect(
      createAppointment.run({
        date: new Date(2020, 4, 10, 11),
        user_id: 'user-id',
        provider_id: 'provider-id',
      }),
    ).rejects.toEqual(
      new AppError("You can't create an appointment on a past date"),
    );
  });

  it('should not be able to create an appointment in an hour that already started', async () => {
    jest
      .spyOn(Date, 'now')
      .mockImplementation(() => new Date(2020, 4, 10, 12, 10).getTime());

    await expect(
      createAppointment.run({
        date: new Date(2020, 4, 10, 12, 30),
        user_id: 'user-id',
        provider_id: 'provider-id',
      }),
    ).rejects.toEqual(
      new AppError("You can't create an appointment on a past date"),
    );
  });

  it('should not be able to create an appointment with same user as provider', async () => {
    await expect(
      createAppointment.run({
        date: new Date(2020, 4, 10, 13),
        user_id: 'user-id',
        provider_id: 'user-id',
      }),
    ).rejects.toEqual(
      new AppError("You can't create an appointment with yourself"),
    );
  });

  it('should not be able to create an appointment before 8am or after 5pm', async () => {
    const error = new AppError(
      'You can only create appointments between 8am and 5pm',
    );

    await expect(
      createAppointment.run({
        date: new Date(2020, 4, 11, 7),
        user_id: 'user-id',
        provider_id: 'provider-id',
      }),
    ).rejects.toEqual(error);

    await expect(
      createAppointment.run({
        date: new Date(2020, 4, 11, 18),
        user_id: 'user-id',
        provider_id: 'provider-id',
      }),
    ).rejects.toEqual(error);
  });

  it('should be able to create appointments at 8am and at 5pm', async () => {
    const first = await createAppointment.run({
      date: new Date(2020, 4, 11, 8),
      user_id: 'user-id',
      provider_id: 'provider-id',
    });

    const last = await createAppointment.run({
      date: new Date(2020, 4, 11, 17),
      user_id: 'user-id',
      provider_id: 'provider-id',
    });

    expect(first.date).toEqual(new Date(2020, 4, 11, 8));
    expect(last.date).toEqual(new Date(2020, 4, 11, 17));
  });

  it('should notify the provider about the new appointment', async () => {
    const createNotification = jest.spyOn(
      fakeNotificationsRepository,
      'create',
    );

    await createAppointment.run({
      date: new Date(2020, 4, 10, 13),
      user_id: 'user-id',
      provider_id: 'provider-id',
    });

    expect(createNotification).toHaveBeenCalledWith({
      content: 'Novo agendamento para dia 10/05/2020 às 13:00h',
      recipient_id: 'provider-id',
    });
  });

  it('should invalidate the cached appointments of the provider on that day', async () => {
    const cacheKey = 'provider-appointments:provider-id:2020-5-10';

    await fakeCacheProvider.save(cacheKey, []);
    await fakeCacheProvider.save(
      'provider-appointments:provider-id:2020-5-11',
      [],
    );

    await createAppointment.run({
      date: new Date(2020, 4, 10, 13),
      user_id: 'user-id',
      provider_id: 'provider-id',
    });

    expect(await fakeCacheProvider.recover(cacheKey)).toBeNull();
    expect(
      await fakeCacheProvider.recover(
        'provider-appointments:provider-id:2020-5-11',
      ),
    ).toEqual([]);
  });
});
