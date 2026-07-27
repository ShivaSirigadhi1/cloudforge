const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../utils/database');
const { sendEmail } = require('../utils/email');
const { asyncHandler } = require('../middleware/errorHandler');
const { sendNotificationSchema, bulkNotificationSchema } = require('./validation');
const logger = require('../utils/logger');

const router = express.Router();

router.post(
  '/send',
  asyncHandler(async (req, res) => {
    const parsed = sendNotificationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.issues });
    }

    const { userId, type, subject, body } = parsed.data;
    const id = uuidv4();

    await query(
      'INSERT INTO notifications (id, user_id, type, subject, body, status) VALUES ($1, $2, $3, $4, $5, $6)',
      [id, userId, type, subject, body, 'pending'],
    );

    if (type === 'email') {
      const userResult = await query('SELECT email FROM users WHERE id = $1', [userId]);
      if (userResult.rows.length > 0) {
        const emailResult = await sendEmail({
          to: userResult.rows[0].email,
          subject,
          body,
        });

        await query('UPDATE notifications SET status = $1, sent_at = NOW() WHERE id = $2', [
          emailResult.success ? 'sent' : 'failed',
          id,
        ]);
      }
    } else {
      await query('UPDATE notifications SET status = $1, sent_at = NOW() WHERE id = $2', ['sent', id]);
    }

    logger.info('Notification sent', { notificationId: id, userId, type });
    res.status(201).json({ id, status: 'sent' });
  }),
);

router.post(
  '/bulk',
  asyncHandler(async (req, res) => {
    const parsed = bulkNotificationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.issues });
    }

    const { userIds, type, subject, body } = parsed.data;
    const results = [];

    for (const userId of userIds) {
      const id = uuidv4();
      await query(
        'INSERT INTO notifications (id, user_id, type, subject, body, status) VALUES ($1, $2, $3, $4, $5, $6)',
        [id, userId, type, subject, body, 'pending'],
      );
      results.push({ id, userId, status: 'queued' });
    }

    logger.info('Bulk notifications queued', { count: results.length });
    res.status(201).json({ notifications: results, total: results.length });
  }),
);

router.get(
  '/user/:userId',
  asyncHandler(async (req, res) => {
    const limit = Math.min(parseInt(req.query.limit || '50', 10), 100);
    const offset = parseInt(req.query.offset || '0', 10);

    const result = await query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [req.params.userId, limit, offset],
    );

    res.json({ notifications: result.rows, total: result.rows.length });
  }),
);

module.exports = router;
