const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');

jest.mock('http-proxy-middleware', () => ({
  createProxyMiddleware: () => (req, res, next) => next(),
}));

const { authenticate } = require('../src/middleware/auth');
const { rateLimitMiddleware } = require('../src/middleware/rateLimit');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-jwt-secret';

describe('API Gateway', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use(express.json());
  });

  describe('Health checks', () => {
    it('should return healthy status', async () => {
      app.get('/health', (req, res) => {
        res.json({ status: 'healthy', service: 'api-gateway' });
      });

      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('healthy');
    });

    it('should return ready status', async () => {
      app.get('/ready', (req, res) => {
        res.json({ status: 'ready', service: 'api-gateway' });
      });

      const res = await request(app).get('/ready');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ready');
    });
  });

  describe('Authentication middleware', () => {
    it('should allow public paths without token', () => {
      app.use(authenticate);
      app.get('/api/auth/login', (req, res) => res.json({ ok: true }));

      return request(app)
        .get('/api/auth/login')
        .then((res) => expect(res.status).toBe(200));
    });

    it('should reject protected paths without token', () => {
      app.use(authenticate);
      app.get('/api/users/me', (req, res) => res.json({ ok: true }));

      return request(app)
        .get('/api/users/me')
        .then((res) => expect(res.status).toBe(401));
    });

    it('should allow protected paths with valid token', () => {
      const token = jwt.sign({ userId: 'user-1' }, JWT_SECRET);
      app.use(authenticate);
      app.get('/api/users/me', (req, res) => res.json({ ok: true }));

      return request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${token}`)
        .then((res) => expect(res.status).toBe(200));
    });
  });

  describe('Rate limiting', () => {
    it('should allow normal requests', async () => {
      app.use(rateLimitMiddleware);
      app.get('/test', (req, res) => res.json({ ok: true }));

      const res = await request(app).get('/test');
      expect(res.status).toBe(200);
    });
  });
});
