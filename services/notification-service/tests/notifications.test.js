const request = require('supertest');
const express = require('express');

jest.mock('../src/utils/database', () => ({
  query: jest.fn(),
  pool: { query: jest.fn() },
}));

jest.mock('../src/utils/email', () => ({
  sendEmail: jest.fn().mockResolvedValue({ success: true, messageId: 'test-123' }),
}));

const { query } = require('../src/utils/database');
const notificationRoutes = require('../src/routes/notifications');

const app = express();
app.use(express.json());
app.use('/api/notifications', notificationRoutes);

describe('Notification Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/notifications/send', () => {
    it('should send a notification', async () => {
      query.mockResolvedValueOnce({ rows: [] });
      query.mockResolvedValueOnce({ rows: [{ email: 'user@example.com' }] });
      query.mockResolvedValueOnce({ rows: [] });

      const res = await request(app).post('/api/notifications/send').send({
        userId: '550e8400-e29b-41d4-a716-446655440000',
        type: 'email',
        subject: 'Test Notification',
        body: '<h1>Hello</h1>',
      });

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('sent');
    });

    it('should validate input', async () => {
      const res = await request(app).post('/api/notifications/send').send({
        userId: 'invalid',
        type: 'sms',
        subject: '',
        body: '',
      });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/notifications/bulk', () => {
    it('should send bulk notifications', async () => {
      query.mockResolvedValue({ rows: [] });

      const res = await request(app).post('/api/notifications/bulk').send({
        userIds: [
          '550e8400-e29b-41d4-a716-446655440000',
          '550e8400-e29b-41d4-a716-446655440001',
        ],
        type: 'in_app',
        subject: 'Bulk Notification',
        body: 'Hello everyone!',
      });

      expect(res.status).toBe(201);
      expect(res.body.total).toBe(2);
    });
  });

  describe('GET /api/notifications/user/:userId', () => {
    it('should return user notifications', async () => {
      query.mockResolvedValueOnce({
        rows: [{ id: 'notif-1', subject: 'Test' }],
      });

      const res = await request(app).get(
        '/api/notifications/user/550e8400-e29b-41d4-a716-446655440000',
      );

      expect(res.status).toBe(200);
      expect(res.body.notifications).toHaveLength(1);
    });
  });
});
