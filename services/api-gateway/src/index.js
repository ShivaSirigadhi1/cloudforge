const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { authenticate } = require('./middleware/auth');
const { rateLimitMiddleware } = require('./middleware/rateLimit');
const { setupProxies } = require('./routes/proxy');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use(rateLimitMiddleware);

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'api-gateway', timestamp: new Date().toISOString() });
});

app.get('/ready', (req, res) => {
  res.json({ status: 'ready', service: 'api-gateway' });
});

app.use(authenticate);
setupProxies(app);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`API Gateway running on port ${PORT}`);
  });
}

module.exports = app;
