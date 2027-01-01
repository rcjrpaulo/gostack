import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { container } from 'tsyringe';
import { sign } from 'jsonwebtoken';

import authConfig from '@config/auth';
import uploadConfig from '@config/upload';
import FakeUsersRepository from '@modules/users/repositories/fakes/FakeUsersRepository';
import FakeUserTokensRepository from '@modules/users/repositories/fakes/FakeUserTokensRepository';
import FakeAppointmentsRepository from '@modules/appointments/repositories/fakes/FakeAppointmentsRepository';
import FakeNotificationsRepository from '@modules/notifications/repositories/fakes/FakeNotificationsRepository';
import FakeCacheProvider from '@shared/container/providers/CacheProvider/fakes/FakeCacheProvider';
import FakeMailProvider from '@shared/container/providers/MailProvider/fakes/FakeMailProvider';
import FakeStorageProvider from '@shared/container/providers/StorageProvider/fakes/FakeStorageProvides';
import app from './app';

// The whole API runs here without Postgres, MongoDB, Redis or e-mail sending:
// the request limit is tested in rateLimiter.spec.ts, and the real repositories
// and providers are replaced by the fakes in the container.
jest.mock('./middlewares/rateLimiter', () => ({
  __esModule: true,
  default: (_request: unknown, _response: unknown, next: () => void) => next(),
}));

jest.mock('@shared/infra/typeorm', () => ({
  dataSource: { getRepository: jest.fn() },
  mongoDataSource: { getMongoRepository: jest.fn() },
}));

jest.mock('ioredis');

jest.mock('nodemailer', () => ({
  __esModule: true,
  default: {
    createTestAccount: jest.fn(async () => ({ smtp: {} })),
    createTransport: jest.fn(),
  },
}));

let fakeUsersRepository: FakeUsersRepository;
let fakeUserTokensRepository: FakeUserTokensRepository;
let fakeAppointmentsRepository: FakeAppointmentsRepository;
let fakeNotificationsRepository: FakeNotificationsRepository;
let fakeMailProvider: FakeMailProvider;
let fakeStorageProvider: FakeStorageProvider;

const createUser = async (name: string, email: string): Promise<string> => {
  const response = await request(app)
    .post('/users')
    .send({ name, email, password: '123456' });

  return response.body.id;
};

const authenticate = async (email: string): Promise<string> => {
  const response = await request(app)
    .post('/sessions')
    .send({ email, password: '123456' });

  return `Bearer ${response.body.token}`;
};

// tomorrow, on the hour, within opening hours
const tomorrowAt = (hour: number): Date => {
  const date = new Date();

  date.setDate(date.getDate() + 1);
  date.setHours(hour, 0, 0, 0);

  return date;
};

describe('App (HTTP)', () => {
  beforeEach(() => {
    fakeUsersRepository = new FakeUsersRepository();
    fakeUserTokensRepository = new FakeUserTokensRepository();
    fakeAppointmentsRepository = new FakeAppointmentsRepository();
    fakeNotificationsRepository = new FakeNotificationsRepository();
    fakeMailProvider = new FakeMailProvider();
    fakeStorageProvider = new FakeStorageProvider();

    container.registerInstance('UsersRepository', fakeUsersRepository);
    container.registerInstance(
      'UserTokensRepository',
      fakeUserTokensRepository,
    );
    container.registerInstance(
      'AppointmentsRepository',
      fakeAppointmentsRepository,
    );
    container.registerInstance(
      'NotificationsRepository',
      fakeNotificationsRepository,
    );
    container.registerInstance('CacheProvider', new FakeCacheProvider());
    container.registerInstance('MailProvider', fakeMailProvider);
    container.registerInstance('StorageProvider', fakeStorageProvider);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('POST /users', () => {
    it('should create a user and never return the password', async () => {
      const response = await request(app).post('/users').send({
        name: 'User Test',
        email: 'usertest@mail.com',
        password: '123456',
      });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        name: 'User Test',
        email: 'usertest@mail.com',
        avatar_url: null,
      });
      expect(response.body).toHaveProperty('id');
      expect(response.body).not.toHaveProperty('password');
    });

    it('should store the password hashed', async () => {
      await createUser('User Test', 'usertest@mail.com');

      const user = await fakeUsersRepository.findByEmail('usertest@mail.com');

      expect(user?.password).not.toBe('123456');
      expect(user?.password).toMatch(/^\$2/);
    });

    it('should not create two users with the same email', async () => {
      await createUser('User Test', 'usertest@mail.com');

      const response = await request(app).post('/users').send({
        name: 'Other User',
        email: 'usertest@mail.com',
        password: '123456',
      });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: 'error',
        message: 'Email address already used.',
      });
    });
  });

  describe('POST /sessions', () => {
    it('should return the user without password and a token', async () => {
      const user_id = await createUser('User Test', 'usertest@mail.com');

      const response = await request(app)
        .post('/sessions')
        .send({ email: 'usertest@mail.com', password: '123456' });

      expect(response.status).toBe(200);
      expect(response.body.user).toMatchObject({
        id: user_id,
        email: 'usertest@mail.com',
      });
      expect(response.body.user).not.toHaveProperty('password');
      expect(typeof response.body.token).toBe('string');
    });

    it('should answer 401 with a wrong password', async () => {
      await createUser('User Test', 'usertest@mail.com');

      const response = await request(app)
        .post('/sessions')
        .send({ email: 'usertest@mail.com', password: 'wrong-password' });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: 'error',
        message: 'Incorrect email/password combination.',
      });
    });

    it('should answer 401 with an email that does not exist', async () => {
      const response = await request(app)
        .post('/sessions')
        .send({ email: 'usertest@mail.com', password: '123456' });

      expect(response.status).toBe(401);
    });

    it('should answer 401 when the request has no body', async () => {
      const response = await request(app).post('/sessions');

      expect(response.status).toBe(401);
      expect(response.body.message).toBe(
        'Incorrect email/password combination.',
      );
    });
  });

  describe('authentication', () => {
    const privateRoutes: Array<['get' | 'post' | 'put' | 'patch', string]> = [
      ['get', '/profile'],
      ['put', '/profile'],
      ['patch', '/users/avatar'],
      ['get', '/providers'],
      ['get', '/providers/provider-id/day-availability'],
      ['get', '/providers/provider-id/month-availability'],
      ['post', '/appointments'],
      ['get', '/appointments/me'],
    ];

    it.each(privateRoutes)(
      'should answer 401 on %s %s without a token',
      async (method, route) => {
        const response = await request(app)[method](route);

        expect(response.status).toBe(401);
        expect(response.body).toEqual({
          status: 'error',
          message: 'JWT token is missing',
        });
      },
    );

    it('should answer 401 with an invalid token', async () => {
      const response = await request(app)
        .get('/profile')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: 'error',
        message: 'Invalid JWT token',
      });
    });

    it('should answer 401 with a token signed with another secret', async () => {
      const user_id = await createUser('User Test', 'usertest@mail.com');

      const token = sign({}, 'another-secret', { subject: user_id });

      const response = await request(app)
        .get('/profile')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(401);
      expect(response.body.message).toBe('Invalid JWT token');
    });

    it('should answer 401 with an expired token', async () => {
      const user_id = await createUser('User Test', 'usertest@mail.com');

      const token = sign({}, authConfig.jwt.secret, {
        subject: user_id,
        expiresIn: -10,
      });

      const response = await request(app)
        .get('/profile')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(401);
      expect(response.body.message).toBe('Invalid JWT token');
    });
  });

  describe('/profile', () => {
    it('should show the profile of the logged user', async () => {
      const user_id = await createUser('User Test', 'usertest@mail.com');
      const authorization = await authenticate('usertest@mail.com');

      const response = await request(app)
        .get('/profile')
        .set('Authorization', authorization);

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        id: user_id,
        name: 'User Test',
        email: 'usertest@mail.com',
      });
      expect(response.body).not.toHaveProperty('password');
    });

    it('should answer 404 when the user of the token does not exist anymore', async () => {
      const token = sign({}, authConfig.jwt.secret, {
        subject: 'deleted-user',
      });

      const response = await request(app)
        .get('/profile')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('User not found.');
    });

    it('should update name, email and password of the logged user', async () => {
      await createUser('User Test', 'usertest@mail.com');
      const authorization = await authenticate('usertest@mail.com');

      const response = await request(app)
        .put('/profile')
        .set('Authorization', authorization)
        .send({
          name: 'User Updated',
          email: 'updated@mail.com',
          old_password: '123456',
          password: '654321',
        });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        name: 'User Updated',
        email: 'updated@mail.com',
      });
      expect(response.body).not.toHaveProperty('password');

      const session = await request(app)
        .post('/sessions')
        .send({ email: 'updated@mail.com', password: '654321' });

      expect(session.status).toBe(200);
    });

    it('should not update the password with a wrong old password', async () => {
      await createUser('User Test', 'usertest@mail.com');
      const authorization = await authenticate('usertest@mail.com');

      const response = await request(app)
        .put('/profile')
        .set('Authorization', authorization)
        .send({
          name: 'User Test',
          email: 'usertest@mail.com',
          old_password: 'wrong-password',
          password: '654321',
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        'Old password does not match current password.',
      );
    });

    it('should not update the email to one already in use', async () => {
      await createUser('Other User', 'other@mail.com');
      await createUser('User Test', 'usertest@mail.com');
      const authorization = await authenticate('usertest@mail.com');

      const response = await request(app)
        .put('/profile')
        .set('Authorization', authorization)
        .send({ name: 'User Test', email: 'other@mail.com' });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('E-mail already in use.');
    });
  });

  describe('PATCH /users/avatar', () => {
    it('should save the uploaded file as the avatar of the logged user', async () => {
      const saveFile = jest.spyOn(fakeStorageProvider, 'saveFile');

      await createUser('User Test', 'usertest@mail.com');
      const authorization = await authenticate('usertest@mail.com');

      const response = await request(app)
        .patch('/users/avatar')
        .set('Authorization', authorization)
        .attach('avatar', Buffer.from('fake image'), 'avatar.png');

      const [[filename]] = saveFile.mock.calls;

      // the upload lands in the project's tmp folder; the test deletes what it created
      await fs.promises.unlink(path.resolve(uploadConfig.tmpFolder, filename));

      expect(response.status).toBe(200);
      expect(filename).toMatch(/^[0-9a-f]{20}-avatar\.png$/);
      expect(response.body.avatar_url).toBe(
        `${process.env.APP_API_URL}/files/${filename}`,
      );
      expect(response.body).not.toHaveProperty('password');
    });

    it('should answer 400 without a file', async () => {
      await createUser('User Test', 'usertest@mail.com');
      const authorization = await authenticate('usertest@mail.com');

      const response = await request(app)
        .patch('/users/avatar')
        .set('Authorization', authorization);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: 'error',
        message: 'Avatar file is required.',
      });
    });
  });

  describe('GET /files', () => {
    it('should serve the files of the uploads folder', async () => {
      const filename = `test-${Date.now()}.txt`;
      const filePath = path.resolve(uploadConfig.uploadsFolder, filename);

      await fs.promises.mkdir(uploadConfig.uploadsFolder, { recursive: true });
      await fs.promises.writeFile(filePath, 'avatar content');

      const response = await request(app).get(`/files/${filename}`);

      await fs.promises.unlink(filePath);

      expect(response.status).toBe(200);
      expect(response.text).toBe('avatar content');
    });
  });

  describe('GET /providers', () => {
    it('should list every user except the logged one, without passwords', async () => {
      const provider_id = await createUser('Provider', 'provider@mail.com');
      await createUser('User Test', 'usertest@mail.com');
      const authorization = await authenticate('usertest@mail.com');

      const response = await request(app)
        .get('/providers')
        .set('Authorization', authorization);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toMatchObject({
        id: provider_id,
        name: 'Provider',
      });
      expect(response.body[0]).not.toHaveProperty('password');
    });
  });

  describe('appointments', () => {
    let provider_id: string;
    let user_id: string;
    let authorization: string;
    let providerAuthorization: string;

    beforeEach(async () => {
      provider_id = await createUser('Provider', 'provider@mail.com');
      user_id = await createUser('User Test', 'usertest@mail.com');
      authorization = await authenticate('usertest@mail.com');
      providerAuthorization = await authenticate('provider@mail.com');
    });

    it('should create an appointment for the logged user and notify the provider', async () => {
      const createNotification = jest.spyOn(
        fakeNotificationsRepository,
        'create',
      );
      const date = tomorrowAt(10);

      const response = await request(app)
        .post('/appointments')
        .set('Authorization', authorization)
        .send({ provider_id, date: date.toISOString() });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        provider_id,
        user_id,
        date: date.toISOString(),
      });
      expect(createNotification).toHaveBeenCalledWith(
        expect.objectContaining({ recipient_id: provider_id }),
      );
    });

    it('should not create two appointments on the same time with the same provider', async () => {
      const date = tomorrowAt(10).toISOString();

      await request(app)
        .post('/appointments')
        .set('Authorization', authorization)
        .send({ provider_id, date });

      const response = await request(app)
        .post('/appointments')
        .set('Authorization', authorization)
        .send({ provider_id, date });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: 'error',
        message: 'This appointment is already booked',
      });
    });

    it('should not create an appointment with yourself', async () => {
      const response = await request(app)
        .post('/appointments')
        .set('Authorization', authorization)
        .send({ provider_id: user_id, date: tomorrowAt(10).toISOString() });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "You can't create an appointment with yourself",
      );
    });

    it('should not create an appointment on a past date', async () => {
      const response = await request(app)
        .post('/appointments')
        .set('Authorization', authorization)
        .send({ provider_id, date: '2020-05-20T13:00:00.000Z' });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "You can't create an appointment on a past date",
      );
    });

    it('should not create an appointment outside the business hours', async () => {
      const response = await request(app)
        .post('/appointments')
        .set('Authorization', authorization)
        .send({ provider_id, date: tomorrowAt(18).toISOString() });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        'You can only create appointments between 8am and 5pm',
      );
    });

    it('should list the appointments of the logged provider on a day, with the client', async () => {
      const date = tomorrowAt(10);

      await request(app)
        .post('/appointments')
        .set('Authorization', authorization)
        .send({ provider_id, date: date.toISOString() });

      const query = {
        day: date.getDate(),
        month: date.getMonth() + 1,
        year: date.getFullYear(),
      };

      const response = await request(app)
        .get('/appointments/me')
        .query(query)
        .set('Authorization', providerAuthorization);

      const clientResponse = await request(app)
        .get('/appointments/me')
        .query(query)
        .set('Authorization', authorization);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toMatchObject({ provider_id, user_id });
      expect(clientResponse.body).toEqual([]);
    });

    it('should list the availability of a provider on a day', async () => {
      const date = tomorrowAt(10);

      await request(app)
        .post('/appointments')
        .set('Authorization', authorization)
        .send({ provider_id, date: date.toISOString() });

      const response = await request(app)
        .get(`/providers/${provider_id}/day-availability`)
        .query({
          day: date.getDate(),
          month: date.getMonth() + 1,
          year: date.getFullYear(),
        })
        .set('Authorization', authorization);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([
        { hour: 8, available: true },
        { hour: 9, available: true },
        { hour: 10, available: false },
        { hour: 11, available: true },
        { hour: 12, available: true },
        { hour: 13, available: true },
        { hour: 14, available: true },
        { hour: 15, available: true },
        { hour: 16, available: true },
        { hour: 17, available: true },
      ]);
    });

    it('should list the availability of a provider on a month', async () => {
      const nextYear = new Date().getFullYear() + 1;

      const response = await request(app)
        .get(`/providers/${provider_id}/month-availability`)
        .query({ month: 2, year: nextYear })
        .set('Authorization', authorization);

      const daysInFebruary = new Date(nextYear, 2, 0).getDate();

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(daysInFebruary);
      expect(response.body[0]).toEqual({ day: 1, available: true });
    });
  });

  describe('/password', () => {
    it('should send the forgot password mail', async () => {
      const sendMail = jest.spyOn(fakeMailProvider, 'sendMail');

      await createUser('User Test', 'usertest@mail.com');

      const response = await request(app)
        .post('/password/forgot')
        .send({ email: 'usertest@mail.com' });

      expect(response.status).toBe(204);
      expect(sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: { name: 'User Test', email: 'usertest@mail.com' },
        }),
      );
    });

    it('should answer 400 to forgot password with an unknown email', async () => {
      const response = await request(app)
        .post('/password/forgot')
        .send({ email: 'usertest@mail.com' });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('E-mail does not exists');
    });

    it('should reset the password with the token sent by mail', async () => {
      const generate = jest.spyOn(fakeUserTokensRepository, 'generate');

      await createUser('User Test', 'usertest@mail.com');

      await request(app)
        .post('/password/forgot')
        .send({ email: 'usertest@mail.com' });

      const { token } = await generate.mock.results[0].value;

      const response = await request(app)
        .post('/password/reset')
        .send({ token, password: '654321' });

      const newSession = await request(app)
        .post('/sessions')
        .send({ email: 'usertest@mail.com', password: '654321' });

      const oldSession = await request(app)
        .post('/sessions')
        .send({ email: 'usertest@mail.com', password: '123456' });

      expect(response.status).toBe(204);
      expect(newSession.status).toBe(200);
      expect(oldSession.status).toBe(401);
    });

    it('should answer 404 to reset password with an unknown token', async () => {
      const response = await request(app)
        .post('/password/reset')
        .send({ token: 'unknown-token', password: '654321' });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('User token does not exists.');
    });
  });

  describe('errors', () => {
    it('should answer 500 without details on an unexpected error', async () => {
      const error = new Error('database is down');
      const log = jest
        .spyOn(console, 'log')
        .mockImplementation(() => undefined);

      jest.spyOn(fakeUsersRepository, 'findByEmail').mockRejectedValue(error);

      const response = await request(app)
        .post('/sessions')
        .send({ email: 'usertest@mail.com', password: '123456' });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        status: 'error',
        message: 'Internal server error',
      });
      expect(log).toHaveBeenCalledWith(error);
    });

    it('should answer 404 on an unknown route', async () => {
      const response = await request(app).get('/unknown-route');

      expect(response.status).toBe(404);
    });
  });
});
