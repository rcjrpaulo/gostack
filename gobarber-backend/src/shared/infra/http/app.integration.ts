import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { DataSource } from 'typeorm';

import uploadConfig from '@config/upload';
import { dataSource, mongoDataSource } from '@shared/infra/typeorm';
import UserToken from '@modules/users/infra/typeorm/entities/UserToken';
import Appointment from '@modules/appointments/infra/typeorm/entities/Appointment';
import Notification from '@modules/notifications/infra/typeorm/schemas/Notification';
import app from './app';

// Teste de ponta a ponta com Postgres, MongoDB e Redis de verdade.
// Só o envio de e-mail é falso (não sai nada para a internet).
jest.mock('nodemailer', () => ({
  __esModule: true,
  default: {
    createTestAccount: jest.fn(async () => ({ smtp: {} })),
    createTransport: jest.fn(() => ({
      sendMail: (mail: unknown) => mockSendMail(mail),
    })),
    getTestMessageUrl: jest.fn(),
  },
}));

const mockSendMail = jest.fn(async (_mail: unknown) => ({
  messageId: 'message-id',
}));

const sleep = (ms: number): Promise<void> =>
  new Promise(resolve => {
    setTimeout(resolve, ms);
  });

// A API aceita 5 requisições por segundo por IP: os testes esperam entre uma e outra.
const api = async (): Promise<ReturnType<typeof request>> => {
  await sleep(250);

  return request(app);
};

const createDatabaseIfNeeded = async (): Promise<void> => {
  const adminDataSource = new DataSource({
    type: 'postgres',
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT || 5432),
    username: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASS,
    database: 'postgres',
  });

  await adminDataSource.initialize();

  const databases = await adminDataSource.query(
    'SELECT 1 FROM pg_database WHERE datname = $1',
    [process.env.POSTGRES_DB],
  );

  if (!databases.length) {
    await adminDataSource.query(`CREATE DATABASE "${process.env.POSTGRES_DB}"`);
  }

  await adminDataSource.destroy();
};

// amanhã, em uma hora cheia dentro do horário de atendimento
const tomorrowAt = (hour: number): Date => {
  const date = new Date();

  date.setDate(date.getDate() + 1);
  date.setHours(hour, 0, 0, 0);

  return date;
};

const run = Date.now();
const providerEmail = `provider-${run}@mail.com`;
const clientEmail = `client-${run}@mail.com`;

let provider_id: string;
let client_id: string;
let authorization: string;
let providerAuthorization: string;

describe('API with real databases', () => {
  beforeAll(async () => {
    await createDatabaseIfNeeded();

    await dataSource.initialize();
    await dataSource.runMigrations();
    await dataSource.query(
      'TRUNCATE TABLE appointments, user_tokens, users CASCADE',
    );

    await mongoDataSource.initialize();
    await mongoDataSource.getMongoRepository(Notification).deleteMany({});

    jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterAll(async () => {
    await dataSource.destroy();
    await mongoDataSource.destroy();
  });

  it('should create users, with unique emails', async () => {
    const provider = await (
      await api()
    )
      .post('/users')
      .send({ name: 'Provider', email: providerEmail, password: '123456' });

    const client = await (
      await api()
    )
      .post('/users')
      .send({ name: 'Client', email: clientEmail, password: '123456' });

    const duplicated = await (
      await api()
    )
      .post('/users')
      .send({ name: 'Other', email: clientEmail, password: '123456' });

    provider_id = provider.body.id;
    client_id = client.body.id;

    expect(provider.status).toBe(200);
    expect(client.status).toBe(200);
    expect(client.body).not.toHaveProperty('password');
    expect(duplicated.status).toBe(400);
    expect(duplicated.body.message).toBe('Email address already used.');
  });

  it('should save the dates of the database in the right time', async () => {
    const [{ created_at }] = await dataSource.query(
      'SELECT created_at FROM users WHERE id = $1',
      [client_id],
    );

    // created_at é gravado pelo banco: precisa bater com o relógio da API
    expect(Math.abs(Date.now() - new Date(created_at).getTime())).toBeLessThan(
      60 * 1000,
    );
  });

  it('should authenticate only with the right password', async () => {
    const wrong = await (
      await api()
    )
      .post('/sessions')
      .send({ email: clientEmail, password: 'wrong-password' });

    const session = await (
      await api()
    )
      .post('/sessions')
      .send({ email: clientEmail, password: '123456' });

    const providerSession = await (
      await api()
    )
      .post('/sessions')
      .send({ email: providerEmail, password: '123456' });

    authorization = `Bearer ${session.body.token}`;
    providerAuthorization = `Bearer ${providerSession.body.token}`;

    expect(wrong.status).toBe(401);
    expect(session.status).toBe(200);
    expect(session.body.user.id).toBe(client_id);
    expect(session.body.user).not.toHaveProperty('password');
  });

  it('should show and update the profile', async () => {
    const profile = await (
      await api()
    )
      .get('/profile')
      .set('Authorization', authorization);

    const emailInUse = await (
      await api()
    )
      .put('/profile')
      .set('Authorization', authorization)
      .send({ name: 'Client', email: providerEmail });

    const updated = await (
      await api()
    )
      .put('/profile')
      .set('Authorization', authorization)
      .send({ name: 'Client Updated', email: clientEmail });

    expect(profile.status).toBe(200);
    expect(profile.body).toMatchObject({ id: client_id, email: clientEmail });
    expect(emailInUse.status).toBe(400);
    expect(updated.status).toBe(200);
    expect(updated.body.name).toBe('Client Updated');
  });

  it('should upload the avatar and replace the old one', async () => {
    const first = await (
      await api()
    )
      .patch('/users/avatar')
      .set('Authorization', authorization)
      .attach('avatar', Buffer.from('first image'), 'avatar.png');

    const firstUrl = new URL(first.body.avatar_url).pathname;
    const firstFile = await (await api()).get(firstUrl);

    const second = await (
      await api()
    )
      .patch('/users/avatar')
      .set('Authorization', authorization)
      .attach('avatar', Buffer.from('second image'), 'avatar.png');

    const secondUrl = new URL(second.body.avatar_url).pathname;
    const oldFile = await (await api()).get(firstUrl);
    const secondFile = await (await api()).get(secondUrl);

    // apaga o arquivo que o teste criou na pasta de uploads
    await fs.promises.unlink(
      path.resolve(uploadConfig.uploadsFolder, path.basename(secondUrl)),
    );

    expect(first.status).toBe(200);
    expect(firstFile.status).toBe(200);
    expect(firstFile.body.toString()).toBe('first image');
    expect(second.status).toBe(200);
    expect(oldFile.status).toBe(404);
    expect(secondFile.body.toString()).toBe('second image');
  });

  it('should list the providers without the logged user', async () => {
    const response = await (
      await api()
    )
      .get('/providers')
      .set('Authorization', authorization);

    const cached = await (
      await api()
    )
      .get('/providers')
      .set('Authorization', authorization);

    expect(response.status).toBe(200);
    expect(response.body.map((user: { id: string }) => user.id)).toEqual([
      provider_id,
    ]);
    expect(response.body[0]).not.toHaveProperty('password');
    expect(cached.body).toEqual(response.body);
  });

  it('should create appointments following the rules', async () => {
    const date = tomorrowAt(10);

    const created = await (
      await api()
    )
      .post('/appointments')
      .set('Authorization', authorization)
      .send({ provider_id, date: date.toISOString() });

    const sameTime = await (
      await api()
    )
      .post('/appointments')
      .set('Authorization', authorization)
      .send({ provider_id, date: date.toISOString() });

    const withYourself = await (
      await api()
    )
      .post('/appointments')
      .set('Authorization', authorization)
      .send({ provider_id: client_id, date: tomorrowAt(11).toISOString() });

    const outsideHours = await (
      await api()
    )
      .post('/appointments')
      .set('Authorization', authorization)
      .send({ provider_id, date: tomorrowAt(18).toISOString() });

    const pastDate = await (
      await api()
    )
      .post('/appointments')
      .set('Authorization', authorization)
      .send({ provider_id, date: '2020-05-20T13:00:00.000Z' });

    const saved = await dataSource
      .getRepository(Appointment)
      .findOneBy({ id: created.body.id });

    const notifications = await mongoDataSource
      .getMongoRepository(Notification)
      .find({ where: { recipient_id: provider_id } });

    expect(created.status).toBe(200);
    expect(saved?.date).toEqual(date);
    expect(saved).toMatchObject({ provider_id, user_id: client_id });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].content).toMatch(/^Novo agendamento para dia /);
    expect(sameTime.body.message).toBe('This appointment is already booked');
    expect(withYourself.body.message).toBe(
      "You can't create an appointment with yourself",
    );
    expect(outsideHours.body.message).toBe(
      'You can only create appointments between 8am and 5pm',
    );
    expect(pastDate.body.message).toBe(
      "You can't create an appointment on a past date",
    );
  });

  it('should book an hour only once when the requests arrive together', async () => {
    const date = tomorrowAt(15);
    const book = async (): Promise<request.Response> =>
      request(app)
        .post('/appointments')
        .set('Authorization', authorization)
        .send({ provider_id, date: date.toISOString() });

    // abre as conexões antes: com uma só, os pedidos entrariam em fila e não disputariam o horário
    await Promise.all(
      [1, 2, 3, 4].map(() => dataSource.query('SELECT pg_sleep(0.2)')),
    );
    await sleep(1100);

    const responses = await Promise.all([book(), book(), book(), book()]);
    const refused = responses.filter(response => response.status === 400);

    await sleep(1100);

    // apaga o horário extra para os testes seguintes verem só o primeiro agendamento
    const appointments = dataSource.getRepository(Appointment);
    const saved = await appointments.findBy({ provider_id, date });

    await appointments.remove([...saved]);
    await mongoDataSource
      .getMongoRepository(Notification)
      .deleteMany({ content: { $regex: '15:00' }, recipient_id: provider_id });

    expect(saved).toHaveLength(1);
    expect(refused.map(response => response.body.message)).toEqual(
      Array(3).fill('This appointment is already booked'),
    );
  });

  it('should list the availability of the provider', async () => {
    const date = tomorrowAt(10);
    const query = {
      day: date.getDate(),
      month: date.getMonth() + 1,
      year: date.getFullYear(),
    };

    const day = await (
      await api()
    )
      .get(`/providers/${provider_id}/day-availability`)
      .query(query)
      .set('Authorization', authorization);

    const month = await (
      await api()
    )
      .get(`/providers/${provider_id}/month-availability`)
      .query({ month: query.month, year: query.year })
      .set('Authorization', authorization);

    expect(day.status).toBe(200);
    expect(day.body).toHaveLength(10);
    expect(day.body).toContainEqual({ hour: 10, available: false });
    expect(day.body).toContainEqual({ hour: 11, available: true });
    expect(month.status).toBe(200);
    expect(month.body).toContainEqual({ day: query.day, available: true });
  });

  it('should list the appointments of the provider and refresh the cache on a new one', async () => {
    const date = tomorrowAt(10);
    const query = {
      day: date.getDate(),
      month: date.getMonth() + 1,
      year: date.getFullYear(),
    };

    const first = await (
      await api()
    )
      .get('/appointments/me')
      .query(query)
      .set('Authorization', providerAuthorization);

    await (
      await api()
    )
      .post('/appointments')
      .set('Authorization', authorization)
      .send({ provider_id, date: tomorrowAt(15).toISOString() });

    const second = await (
      await api()
    )
      .get('/appointments/me')
      .query(query)
      .set('Authorization', providerAuthorization);

    expect(first.status).toBe(200);
    expect(first.body).toHaveLength(1);
    expect(first.body[0].user).toMatchObject({ id: client_id });
    expect(first.body[0].user).not.toHaveProperty('password');
    expect(second.body).toHaveLength(2);
  });

  it('should reset the password with the token sent by mail', async () => {
    const forgot = await (
      await api()
    )
      .post('/password/forgot')
      .send({ email: clientEmail });

    const userToken = await dataSource
      .getRepository(UserToken)
      .findOneByOrFail({ user_id: client_id });

    const [[mail]] = mockSendMail.mock.calls as unknown as [
      [{ to: { address: string }; html: string }],
    ];

    const reset = await (
      await api()
    )
      .post('/password/reset')
      .send({ token: userToken.token, password: '654321' });

    const newSession = await (
      await api()
    )
      .post('/sessions')
      .send({ email: clientEmail, password: '654321' });

    const oldSession = await (
      await api()
    )
      .post('/sessions')
      .send({ email: clientEmail, password: '123456' });

    expect(forgot.status).toBe(204);
    expect(mail.to.address).toBe(clientEmail);
    expect(mail.html).toContain(userToken.token);
    expect(Math.abs(Date.now() - userToken.created_at.getTime())).toBeLessThan(
      60 * 1000,
    );
    expect(reset.status).toBe(204);
    expect(newSession.status).toBe(200);
    expect(oldSession.status).toBe(401);
  });

  it('should not reset the password with a token older than 2 hours', async () => {
    await dataSource.query(
      "UPDATE user_tokens SET created_at = now() - interval '2 hours 1 minute' WHERE user_id = $1",
      [client_id],
    );

    const { token } = await dataSource
      .getRepository(UserToken)
      .findOneByOrFail({ user_id: client_id });

    const response = await (
      await api()
    )
      .post('/password/reset')
      .send({ token, password: 'another-password' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Token to reset password expired.');
  });

  it('should block more than 5 requests per second of the same IP', async () => {
    await sleep(1100);

    const responses = await Promise.all(
      Array.from({ length: 8 }, () => request(app).get('/profile')),
    );

    const statuses = responses.map(response => response.status);

    expect(statuses.filter(status => status === 401)).toHaveLength(5);
    expect(statuses.filter(status => status === 429)).toHaveLength(3);
  });
});
