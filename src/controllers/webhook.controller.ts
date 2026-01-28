import { Request, Response } from 'express';
import { messageProcessorService } from '../services/message-processor.service.js';
import { telegramService } from '../services/telegram.service.js';
import { whatsappService } from '../services/whatsapp.service.js';
import { chartService } from '../services/chart.service.js';
import logger from '../utils/logger.js';
import { TelegramUpdate, WhatsAppMessage } from '../models/schemas.js';

export class WebhookController {
  async telegramWebhook(req: Request, res: Response): Promise<void> {
    try {
      const update = req.body as TelegramUpdate;
      logger.info(`Telegram webhook received: ${JSON.stringify(update)}`);

      // Parsear mensagem
      const messageInfo = telegramService.parseUpdate(update);

      if (!messageInfo || !messageInfo.text) {
        logger.warn('Invalid Telegram message');
        res.json({ ok: true });
        return;
      }

      const userId = String(messageInfo.user_id);
      const chatId = String(messageInfo.chat_id);
      const userMessage = messageInfo.text;

      logger.info(`Processing Telegram message from ${userId}: ${userMessage}`);

      // Processar mensagem
      const response = await messageProcessorService.processMessage(
        userId,
        'telegram',
        userMessage
      );

      // Enviar resposta de texto
      await telegramService.sendMessage(chatId, response.response_text);

      // TODO: Implementar envio de gráfico
      // if (response.chart_image) {
      //   await telegramService.sendPhoto(chatId, response.chart_image, 'Gráfico da análise');
      // }

      res.json({ ok: true });
    } catch (error) {
      logger.error(`Error in Telegram webhook: ${error}`);
      res.json({ ok: true }); // Retornar OK para não reenviar
    }
  }

  async telegramVerify(req: Request, res: Response): Promise<void> {
    logger.info('Telegram webhook verification');
    res.json({ ok: true });
  }

  async whatsappWebhook(req: Request, res: Response): Promise<void> {
    try {
      const data = req.body as WhatsAppMessage;
      logger.info('WhatsApp webhook received');

      // Parsear mensagem
      const messageInfo = whatsappService.parseWebhook(data);

      if (!messageInfo || !messageInfo.message_text) {
        logger.warn('Invalid WhatsApp message');
        res.json({ ok: true });
        return;
      }

      const userPhone = messageInfo.phone;
      const userName = messageInfo.name;
      const userMessage = messageInfo.message_text;

      logger.info(`Processing WhatsApp message from ${userPhone}: ${userMessage}`);

      // Processar mensagem
      const response = await messageProcessorService.processMessage(
        userPhone,
        'whatsapp',
        userMessage
      );

      // Enviar resposta de texto
      await whatsappService.sendMessage(userPhone, response.response_text);

      // TODO: Implementar envio de imagem
      // if (response.chart_image) {
      //   await whatsappService.sendImage(userPhone, response.chart_image, 'Gráfico da análise');
      // }

      res.json({ ok: true });
    } catch (error) {
      logger.error(`Error in WhatsApp webhook: ${error}`);
      res.json({ ok: true }); // Retornar OK para não reenviar
    }
  }

  async whatsappVerify(req: Request, res: Response): Promise<void> {
    try {
      const { 'hub.challenge': challenge, 'hub.verify_token': token } = req.query;

      logger.info('WhatsApp webhook verification');

      if (!challenge || !token) {
        res.status(400).json({ error: 'Missing parameters' });
        return;
      }

      const result = whatsappService.verifyWebhook(
        String(token),
        String(challenge)
      );

      if (!result) {
        res.status(403).json({ error: 'Invalid token' });
        return;
      }

      res.send(result);
    } catch (error) {
      logger.error(`Error in WhatsApp webhook verification: ${error}`);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

export const webhookController = new WebhookController();
