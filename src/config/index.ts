import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // API
  api: {
    host: process.env.API_HOST || '0.0.0.0',
    port: parseInt(process.env.API_PORT || '8000', 10),
    debug: process.env.DEBUG === 'true',
    env: process.env.NODE_ENV || 'development',
  },

  // SQL Server
  database: {
    host: process.env.SQL_SERVER_HOST || 'localhost',
    port: parseInt(process.env.SQL_SERVER_PORT || '1433', 10),
    database: process.env.SQL_SERVER_DATABASE || 'BonnaVitta',
    username: process.env.SQL_SERVER_USERNAME || 'sa',
    password: process.env.SQL_SERVER_PASSWORD || 'YourPassword123!',
    options: {
      trustServerCertificate: true,
      encrypt: true,
    },
    pool: {
      max: 5,
      min: 1,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    },
  },

  // Groq API
  groq: {
    apiKey: process.env.GROQ_API_KEY || '',
    model: 'mixtral-8x7b-32768',
  },

  // Telegram
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    webhookUrl: process.env.TELEGRAM_WEBHOOK_URL || '',
  },

  // WhatsApp
  whatsapp: {
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
    webhookVerifyToken: process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || '',
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

export default config;
