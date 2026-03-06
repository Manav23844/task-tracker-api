const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

describe('Task API', () => {
  let token;

  beforeAll(async () => {
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();

    const user = await prisma.user.create({
      data: {
        name: 'Task User',
        email: 'taskuser@example.com',
        password: '$2b$10$abcdefghijklmnopqrstuv', 
        role: 'user',
      },
    });

    const loginRes = await request(app)
      .post('/auth/login')
      .send({
        email: user.email,
        password: 'password123',
      });

    
    if (loginRes.statusCode !== 200) {
      const registerRes = await request(app)
        .post('/auth/register')
        .send({
          name: 'Task User',
          email: 'taskuser2@example.com',
          password: 'password123',
        });
      token = registerRes.body.token;
    } else {
      token = loginRes.body.token;
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test('POST /tasks should create a task for authenticated user', async () => {
    const res = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'My first task',
        description: 'Do something important',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe('My first task');
  });

  test('GET /tasks should list tasks for authenticated user', async () => {
    const res = await request(app)
      .get('/tasks')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

