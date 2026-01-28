import express from 'express';
import { initializeDatabase, closeDatabase } from './config/database.js';
import config from './config/index.js';
import logger from './utils/logger.js';
import chatRoutes from './routes/chat.routes.js';
import webhookRoutes from './routes/webhook.routes.js';
import { chatController } from './controllers/chat.controller.js';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/', (req, res) => chatController.rootEndpoint(req, res));

// Routes
app.use('/api/chat', chatRoutes);
app.use('/webhook', webhookRoutes);

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error(`Error: ${err.message}`);
  res.status(500).json({
    error: 'Internal server error',
    message: config.api.debug ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path,
  });
});

// Start server
async function start() {
  try {
    // Inicializar banco de dados
    await initializeDatabase();
    logger.info('Database initialized');

    // Iniciar servidor
    app.listen(config.api.port, config.api.host, () => {
      logger.info(
        `Server running on http://${config.api.host}:${config.api.port}`
      );
      logger.info(`Environment: ${config.api.env}`);
      logger.info(`Debug: ${config.api.debug}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await closeDatabase();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  await closeDatabase();
  process.exit(0);
});

start();

export default app;
