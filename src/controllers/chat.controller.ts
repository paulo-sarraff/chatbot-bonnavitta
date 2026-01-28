import { Request, Response } from 'express';
import { messageProcessorService } from '../services/message-processor.service.js';
import { healthCheck } from '../config/database.js';
import logger from '../utils/logger.js';
import { MessageRequest } from '../models/schemas.js';

export class ChatController {
  async sendMessage(req: Request, res: Response): Promise<void> {
    try {
      const { user_id, channel, message } = req.body as MessageRequest;

      // Validação básica
      if (!user_id || !channel || !message) {
        res.status(400).json({
          error: 'Missing required fields: user_id, channel, message',
        });
        return;
      }

      if (!['telegram', 'whatsapp'].includes(channel)) {
        res.status(400).json({
          error: "Invalid channel. Use 'telegram' or 'whatsapp'.",
        });
        return;
      }

      logger.info(`Chat request from ${user_id} via ${channel}`);

      const response = await messageProcessorService.processMessage(
        user_id,
        channel,
        message
      );

      res.json(response);
    } catch (error) {
      logger.error(`Error in sendMessage controller: ${error}`);
      res.status(500).json({
        error: 'Internal server error',
      });
    }
  }

  async healthCheckEndpoint(req: Request, res: Response): Promise<void> {
    try {
      const dbHealth = await healthCheck();

      res.json({
        status: dbHealth ? 'ok' : 'error',
        api: 'running',
        database: dbHealth ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error(`Error in healthCheck controller: ${error}`);
      res.status(500).json({
        status: 'error',
        api: 'running',
        database: 'error',
        error: String(error),
      });
    }
  }

  async rootEndpoint(req: Request, res: Response): Promise<void> {
    res.json({
      message: 'Bem-vindo ao Chatbot BonnaVitta',
      version: '0.1.0',
      docs: '/docs',
      health: '/api/chat/health',
      endpoints: {
        chat: 'POST /api/chat/message',
        health: 'GET /api/chat/health',
        telegram_webhook: 'POST /webhook/telegram',
        whatsapp_webhook: 'POST /webhook/whatsapp',
      },
    });
  }
}

export const chatController = new ChatController();
