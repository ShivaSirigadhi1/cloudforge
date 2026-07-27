const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../utils/database');
const { generateToken } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { registerSchema, loginSchema } = require('./validation');
const logger = require('../utils/logger');

const router = express.Router();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.issues });
    }

    const { email, password, name } = parsed.data;

    const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const id = uuidv4();
    const passwordHash = await bcrypt.hash(password, 12);

    await query('INSERT INTO users (id, email, password_hash, name) VALUES ($1, $2, $3, $4)', [
      id,
      email,
      passwordHash,
      name,
    ]);

    const token = generateToken({ userId: id, email });

    logger.info('User registered', { userId: id });
    res.status(201).json({ userId: id, email, name, token });
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.issues });
    }

    const { email, password } = parsed.data;

    const result = await query('SELECT id, password_hash, name FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken({ userId: user.id, email });

    logger.info('User logged in', { userId: user.id });
    res.json({ userId: user.id, email, name: user.name, token });
  }),
);

router.get(
  '/verify',
  asyncHandler(async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    try {
      const { verifyToken } = require('../middleware/auth');
      const decoded = verifyToken(authHeader.split(' ')[1]);
      res.json({ valid: true, user: decoded });
    } catch {
      res.status(401).json({ valid: false, error: 'Invalid token' });
    }
  }),
);

module.exports = router;
