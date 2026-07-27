const { createProxyMiddleware } = require('http-proxy-middleware');

const SERVICES = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
  users: process.env.USER_SERVICE_URL || 'http://localhost:3002',
  notifications: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3003',
};

const createServiceProxy = (path, target) => {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: { [`^${path}`]: '' },
    timeout: 30000,
    proxyTimeout: 30000,
    onError: (err, req, res) => {
      res.status(502).json({ error: 'Service unavailable', service: path });
    },
  });
};

const setupProxies = (app) => {
  app.use('/api/auth', createServiceProxy('/api/auth', SERVICES.auth));
  app.use('/api/users', createServiceProxy('/api/users', SERVICES.users));
  app.use('/api/notifications', createServiceProxy('/api/notifications', SERVICES.notifications));
};

module.exports = { setupProxies, SERVICES };
