import sql from 'mssql';
import config from './index';
import logger from '../utils/logger';

let pool: sql.ConnectionPool | null = null;

export async function initializeDatabase(): Promise<sql.ConnectionPool> {
  try {
    if (pool && pool.connected) {
      logger.info('Database pool already connected');
      return pool;
    }

    pool = new sql.ConnectionPool({
      server: config.database.host,
      port: config.database.port,
      database: config.database.database,
      user: config.database.username,
      password: config.database.password,

      connectionTimeout: config.database.connectionTimeout,
      requestTimeout: config.database.requestTimeout,

      options: config.database.options,

      pool: {
        max: config.database.pool.max,
        min: config.database.pool.min,
        idleTimeoutMillis: config.database.pool.idleTimeoutMillis,
      },
    });


    pool.on('error', (err: Error) => {
      logger.error('Database pool error:', err);
    });

    await pool.connect();
    logger.info('Database connected successfully');

    return pool;
  } catch (error) {
    logger.error('Failed to connect to database:', error);
    throw error;
  }
}

export async function getDatabase(): Promise<sql.ConnectionPool> {
  if (!pool || !pool.connected) {
    return initializeDatabase();
  }
  return pool;
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.close();
    logger.info('Database connection closed');
  }
}

export async function healthCheck(): Promise<boolean> {
  try {
    const db = await getDatabase();
    const result = await db.request().query('SELECT 1 as health');
    return result.recordset.length > 0;
  } catch (error) {
    logger.error('Database health check failed:', error);
    return false;
  }
}
