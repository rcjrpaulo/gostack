import request from 'supertest';

import app from './app';

describe('GET /', () => {
  it('should answer Hello World', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.text).toBe('Hello World');
  });

  it('should answer 404 on any other route', async () => {
    const response = await request(app).get('/users');

    expect(response.status).toBe(404);
  });
});
