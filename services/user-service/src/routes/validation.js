const { z } = require('zod');

const updateUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
});

module.exports = { updateUserSchema };
