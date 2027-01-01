const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { validate: isUuid } = require('uuid');

const app = require('./app');

const invalidId = 'not-a-uuid';
const unknownId = '0b0b0b0b-0b0b-4b0b-8b0b-0b0b0b0b0b0b';

const createProject = async project => {
  const response = await request(app).post('/projects').send(project);

  return response.body;
};

describe('projects API', () => {
  beforeEach(t => {
    // the log of each request does not need to show up in the test output
    t.mock.method(console, 'time', () => {});
    t.mock.method(console, 'timeEnd', () => {});
  });

  describe('GET /projects', () => {
    it('lists the created projects', async () => {
      const project = await createProject({ title: 'List me', owner: 'Ana' });

      const response = await request(app).get('/projects');

      assert.equal(response.status, 200);
      assert.ok(response.body.some(({ id }) => id === project.id));
    });

    it('filters the projects by a part of the title', async () => {
      const mobile = await createProject({ title: 'App Mobile', owner: 'Ana' });
      const web = await createProject({ title: 'Site Web', owner: 'Ana' });

      const response = await request(app)
        .get('/projects')
        .query({ title: 'Mobile' });

      const ids = response.body.map(({ id }) => id);

      assert.equal(response.status, 200);
      assert.ok(ids.includes(mobile.id));
      assert.ok(!ids.includes(web.id));
      assert.ok(response.body.every(({ title }) => title.includes('Mobile')));
    });

    it('answers an empty list when no title matches the filter', async () => {
      await createProject({ title: 'App Mobile', owner: 'Ana' });

      const response = await request(app)
        .get('/projects')
        .query({ title: 'no project has this title' });

      assert.equal(response.status, 200);
      assert.deepEqual(response.body, []);
    });

    it('keeps filtering when there is a project without title', async () => {
      const untitled = await createProject({ owner: 'Ana' });
      const titled = await createProject({
        title: 'Untitled neighbour',
        owner: 'Ana',
      });

      const response = await request(app)
        .get('/projects')
        .query({ title: 'Untitled neighbour' });

      const ids = response.body.map(({ id }) => id);

      assert.equal(response.status, 200);
      assert.ok(ids.includes(titled.id));
      assert.ok(!ids.includes(untitled.id));
    });
  });

  describe('POST /projects', () => {
    it('creates a project with a generated UUID', async () => {
      const response = await request(app)
        .post('/projects')
        .send({ title: 'App React', owner: 'Ana' });

      assert.equal(response.status, 200);
      assert.equal(response.body.title, 'App React');
      assert.equal(response.body.owner, 'Ana');
      assert.ok(isUuid(response.body.id));
    });

    it('gives a different id to each project', async () => {
      const first = await createProject({ title: 'Same', owner: 'Ana' });
      const second = await createProject({ title: 'Same', owner: 'Ana' });

      assert.notEqual(first.id, second.id);
    });

    it('creates a project even when the request has no body', async () => {
      const response = await request(app).post('/projects');

      assert.equal(response.status, 200);
      assert.deepEqual(Object.keys(response.body), ['id']);
      assert.ok(isUuid(response.body.id));
    });
  });

  describe('PUT /projects/:id', () => {
    it('replaces title and owner and keeps the id', async () => {
      const project = await createProject({ title: 'Old title', owner: 'Ana' });

      const response = await request(app)
        .put(`/projects/${project.id}`)
        .send({ title: 'New title', owner: 'Bia' });

      const list = await request(app).get('/projects');

      assert.equal(response.status, 200);
      assert.deepEqual(response.body, {
        id: project.id,
        title: 'New title',
        owner: 'Bia',
      });
      assert.deepEqual(
        list.body.find(({ id }) => id === project.id),
        response.body,
      );
    });

    it('clears title and owner when the request has no body', async () => {
      const project = await createProject({ title: 'Old title', owner: 'Ana' });

      const response = await request(app).put(`/projects/${project.id}`);

      assert.equal(response.status, 200);
      assert.deepEqual(response.body, { id: project.id });
    });

    it('answers 400 when the id is not a UUID', async () => {
      const response = await request(app)
        .put(`/projects/${invalidId}`)
        .send({ title: 'New title', owner: 'Bia' });

      assert.equal(response.status, 400);
      assert.deepEqual(response.body, { error: 'Invalid Project ID.' });
    });

    it('answers 400 when the project does not exist', async () => {
      const response = await request(app)
        .put(`/projects/${unknownId}`)
        .send({ title: 'New title', owner: 'Bia' });

      assert.equal(response.status, 400);
      assert.deepEqual(response.body, { error: 'Project not found!' });
    });
  });

  describe('DELETE /projects/:id', () => {
    it('removes the project', async () => {
      const project = await createProject({ title: 'Delete me', owner: 'Ana' });
      const other = await createProject({ title: 'Keep me', owner: 'Ana' });

      const response = await request(app).delete(`/projects/${project.id}`);

      const list = await request(app).get('/projects');
      const ids = list.body.map(({ id }) => id);

      assert.equal(response.status, 204);
      assert.equal(response.text, '');
      assert.ok(!ids.includes(project.id));
      assert.ok(ids.includes(other.id));
    });

    it('answers 400 when the project was already removed', async () => {
      const project = await createProject({ title: 'Delete me', owner: 'Ana' });

      await request(app).delete(`/projects/${project.id}`);

      const response = await request(app).delete(`/projects/${project.id}`);

      assert.equal(response.status, 400);
      assert.deepEqual(response.body, { error: 'Project not found!' });
    });

    it('answers 400 when the id is not a UUID', async () => {
      const response = await request(app).delete(`/projects/${invalidId}`);

      assert.equal(response.status, 400);
      assert.deepEqual(response.body, { error: 'Invalid Project ID.' });
    });
  });

  describe('request log', () => {
    it('measures every request with the method and the url as label', async t => {
      const time = t.mock.method(console, 'time', () => {});
      const timeEnd = t.mock.method(console, 'timeEnd', () => {});

      await request(app).get('/projects').query({ title: 'React' });

      assert.deepEqual(time.mock.calls[0].arguments, [
        '[GET] /projects?title=React',
      ]);
      assert.deepEqual(timeEnd.mock.calls[0].arguments, [
        '[GET] /projects?title=React',
      ]);
    });
  });

  describe('CORS', () => {
    it('allows requests from any origin', async () => {
      const response = await request(app)
        .get('/projects')
        .set('Origin', 'http://localhost:3000');

      assert.equal(response.headers['access-control-allow-origin'], '*');
    });
  });
});
