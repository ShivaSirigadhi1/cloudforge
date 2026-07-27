const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-jwt-secret';

describe('Auth Middleware', () => {
  const { authenticate, generateToken, verifyToken } = require('../src/middleware/auth');

  it('should generate a valid token', () => {
    const payload = { userId: 'user-1', email: 'test@example.com' };
    const token = generateToken(payload);

    expect(token).toBeDefined();
    expect(typeof token).toBe('string');

    const decoded = verifyToken(token);
    expect(decoded.userId).toBe('user-1');
    expect(decoded.email).toBe('test@example.com');
  });

  it('should reject expired token', () => {
    const token = jwt.sign({ userId: 'user-1' }, JWT_SECRET, { expiresIn: '-1s' });

    expect(() => verifyToken(token)).toThrow();
  });

  it('should authenticate valid request', () => {
    const token = generateToken({ userId: 'user-1' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    authenticate(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.user.userId).toBe('user-1');
  });

  it('should reject missing auth header', () => {
    const req = { headers: {} };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    authenticate(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
  });
});
