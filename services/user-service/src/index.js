const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const userRoutes = require('./routes/users');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'user-service', timestamp: new Date().toISOString() });
});

app.get('/ready', async (req, res) => {
  try {
    const { pool } = require('./utils/database');
    await pool.query('SELECT 1');
    res.json({ status: 'ready', service: 'user-service' });
  } catch (err) {
    res.status(503).json({ status: 'not ready', error: err.message });
  }
});

app.use('/api/users', userRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3002;

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`User service running on port ${PORT}`);
  });
}

module.exports = app;
