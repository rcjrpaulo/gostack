import FakeAppointmentsRepository from '../repositories/fakes/FakeAppointmentsRepository';
import ListProviderMonthAvailabilityService from './ListProviderMonthAvailabilityService';

let fakeAppointmentsRepository: FakeAppointmentsRepository;

let listProviderMonthAvailabilityService: ListProviderMonthAvailabilityService;

describe('ListProviderMonthAvailability', () => {
  beforeEach(() => {
    fakeAppointmentsRepository = new FakeAppointmentsRepository();

    listProviderMonthAvailabilityService =
      new ListProviderMonthAvailabilityService(fakeAppointmentsRepository);

    // "Agora" é sempre 19/05/2020 às 12h
    jest.useFakeTimers().setSystemTime(new Date(2020, 4, 19, 12));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should be able to list the month availability from provider', async () => {
    // dia 20 com os 10 horários ocupados (8h às 17h)
    const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];

    await Promise.all(
      hours.map(hour =>
        fakeAppointmentsRepository.create({
          provider_id: 'provider-id',
          user_id: 'user-id',
          date: new Date(2020, 4, 20, hour, 0, 0),
        }),
      ),
    );

    await fakeAppointmentsRepository.create({
      provider_id: 'provider-id',
      user_id: 'user-id',
      date: new Date(2020, 4, 21, 9, 0, 0),
    });

    const availability = await listProviderMonthAvailabilityService.run({
      provider_id: 'provider-id',
      month: 5,
      year: 2020,
    });

    expect(availability).toHaveLength(31);
    expect(availability).toEqual(
      expect.arrayContaining([
        { day: 18, available: false },
        { day: 19, available: true },
        { day: 20, available: false },
        { day: 21, available: true },
        { day: 22, available: true },
        { day: 31, available: true },
      ]),
    );
  });

  it('should list past days as unavailable and the current day as available', async () => {
    const availability = await listProviderMonthAvailabilityService.run({
      provider_id: 'provider-id',
      month: 5,
      year: 2020,
    });

    const availableDays = availability
      .filter(day => day.available)
      .map(day => day.day);

    expect(availableDays).toEqual([
      19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
    ]);
  });

  it('should list the right number of days of the month', async () => {
    const february = await listProviderMonthAvailabilityService.run({
      provider_id: 'provider-id',
      month: 2,
      year: 2021,
    });

    expect(february.map(day => day.day)).toEqual(
      Array.from({ length: 28 }, (_, index) => index + 1),
    );
    expect(february.every(day => day.available)).toBe(true);
  });

  it('should keep a day available while it has less than 10 appointments', async () => {
    const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16];

    await Promise.all(
      hours.map(hour =>
        fakeAppointmentsRepository.create({
          provider_id: 'provider-id',
          user_id: 'user-id',
          date: new Date(2020, 4, 20, hour, 0, 0),
        }),
      ),
    );

    const availability = await listProviderMonthAvailabilityService.run({
      provider_id: 'provider-id',
      month: 5,
      year: 2020,
    });

    expect(availability).toContainEqual({ day: 20, available: true });
  });
});
