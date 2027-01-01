import FakeAppointmentsRepository from '../repositories/fakes/FakeAppointmentsRepository';
import ListProviderDayAvailabilityService from './ListProviderDayAvailabilityService';

let fakeAppointmentsRepository: FakeAppointmentsRepository;

let listProviderDayAvailabilityService: ListProviderDayAvailabilityService;

describe('ListProviderDayAvailability', () => {
  beforeEach(() => {
    fakeAppointmentsRepository = new FakeAppointmentsRepository();

    listProviderDayAvailabilityService = new ListProviderDayAvailabilityService(
      fakeAppointmentsRepository,
    );

    // "Now" is always 2020-05-20 at 11:00
    jest
      .spyOn(Date, 'now')
      .mockImplementation(() => new Date(2020, 4, 20, 11).getTime());
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be able to list the day availability from provider', async () => {
    await fakeAppointmentsRepository.create({
      provider_id: 'provider-id',
      user_id: 'user-id',
      date: new Date(2020, 4, 20, 9, 0, 0),
    });

    await fakeAppointmentsRepository.create({
      provider_id: 'provider-id',
      user_id: 'user-id',
      date: new Date(2020, 4, 20, 13, 0, 0),
    });

    await fakeAppointmentsRepository.create({
      provider_id: 'provider-id',
      user_id: 'user-id',
      date: new Date(2020, 4, 20, 15, 0, 0),
    });

    const availability = await listProviderDayAvailabilityService.run({
      provider_id: 'provider-id',
      day: 20,
      month: 5,
      year: 2020,
    });

    // 8:00 to 17:00; hours that have passed (up to 11:00) and booked hours are unavailable
    expect(availability).toEqual([
      { hour: 8, available: false },
      { hour: 9, available: false },
      { hour: 10, available: false },
      { hour: 11, available: false },
      { hour: 12, available: true },
      { hour: 13, available: false },
      { hour: 14, available: true },
      { hour: 15, available: false },
      { hour: 16, available: true },
      { hour: 17, available: true },
    ]);
  });

  it('should list every hour as available on a future day without appointments', async () => {
    await fakeAppointmentsRepository.create({
      provider_id: 'other-provider-id',
      user_id: 'user-id',
      date: new Date(2020, 4, 21, 9, 0, 0),
    });

    const availability = await listProviderDayAvailabilityService.run({
      provider_id: 'provider-id',
      day: 21,
      month: 5,
      year: 2020,
    });

    expect(availability).toHaveLength(10);
    expect(availability.every(hour => hour.available)).toBe(true);
  });
});
