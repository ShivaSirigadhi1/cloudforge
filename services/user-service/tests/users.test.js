const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');

jest.mock('../src/utils/database', () => ({
  query: jest.fn(),
  pool: { query: jest.fn() },
}));

const { query } = require('../src/utils/database');
const userRoutes = require('../src/routes/users');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-jwt-secret';
const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);

const generateAuthHeader = () => {
  const token = jwt.sign({ userId: 'user-1', email: 'test@example.com' }, JWT_SECRET);
  return `Bearer ${token}`;
};

describe('User Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/users/me', () => {
    it('should return current user', async () => {
      query.mockResolvedValueOnce({
        rows: [{ id: 'user-1', email: 'test@example.com', name: 'Test User' }],
      });

      const res = await request(app)
        .get('/api/users/me')
        .set('Authorization', generateAuthHeader());

      expect(res.status).toBe(200);
      expect(res.body.email).toBe('test@example.com');
    });

    it('should reject unauthenticated request', async () => {
      const res = await request(app).get('/api/users/me');
      expect(res.status).toBe(401);
    });
  });

  describe('PUT /api/users/me', () => {
    it('should update user name', async () => {
      query.mockResolvedValueOnce({
        rows: [{ id: 'user-1', email: 'test@example.com', name: 'Updated Name' }],
      });

      const res = await request(app)
        .put('/api/users/me')
        .set('Authorization', generateAuthHeader())
        .send({ name: 'Updated Name' });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Name');
    });
  });

  describe('GET /api/users/', () => {
    it('should return paginated users', async () => {
      query.mockResolvedValueOnce({
        rows: [{ id: 'user-1', email: 'test@example.com' }],
      });
      query.mockResolvedValueOnce({ rows: [{ total: '1' }] });

      const res = await request(app)
        .get('/api/users/')
        .set('Authorization', generateAuthHeader());

      expect(res.status).toBe(200);
      expect(res.body.users).toHaveLength(1);
      expect(res.body.total).toBe(1);
    });
  });
});
