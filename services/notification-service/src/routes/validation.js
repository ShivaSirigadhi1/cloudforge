const { z } = require('zod');

const sendNotificationSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  type: z.enum(['email', 'in_app']),
  subject: z.string().min(1, 'Subject is required').max(200),
  body: z.string().min(1, 'Body is required').max(5000),
});

const bulkNotificationSchema = z.object({
  userIds: z.array(z.string().uuid()).min(1).max(100),
  type: z.enum(['email', 'in_app']),
  subject: z.string().min(1).max(200),
  body: z.string().min(1).max(5000),
});

module.exports = { sendNotificationSchema, bulkNotificationSchema };
