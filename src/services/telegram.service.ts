import axios from 'axios';
import config from '../config/index.js';
import logger from '../utils/logger.js';
import { TelegramUpdate } from '../models/schemas.js';

class TelegramService {
  private apiUrl = 'https://api.telegram.org/bot';

  async sendMessage(chatId: string, text: string): Promise<boolean> {
    try {
      if (!config.telegram.botToken) {
        logger.warn('Telegram bot token not configured');
        return false;
      }

      const url = `${this.apiUrl}${config.telegram.botToken}/sendMessage`;

      await axios.post(url, {
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
      });

      logger.info(`Message sent to Telegram chat ${chatId}`);
      return true;
    } catch (error) {
      logger.error(`Error sending message to Telegram: ${error}`);
      return false;
    }
  }

  async sendPhoto(
    chatId: string,
    photoBuffer: Buffer,
    caption?: string
  ): Promise<boolean> {
    try {
      if (!config.telegram.botToken) {
        logger.warn('Telegram bot token not configured');
        return false;
      }

      const url = `${this.apiUrl}${config.telegram.botToken}/sendPhoto`;

      const formData = new FormData();
      formData.append('chat_id', chatId);
      formData.append('photo', new Blob([photoBuffer], { type: 'image/png' }), 'chart.png');
      if (caption) {
        formData.append('caption', caption);
      }

      await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      logger.info(`Photo sent to Telegram chat ${chatId}`);
      return true;
    } catch (error) {
      logger.error(`Error sending photo to Telegram: ${error}`);
      return false;
    }
  }

  async setWebhook(webhookUrl: string): Promise<boolean> {
    try {
      if (!config.telegram.botToken) {
        logger.warn('Telegram bot token not configured');
        return false;
      }

      const url = `${this.apiUrl}${config.telegram.botToken}/setWebhook`;

      await axios.post(url, {
        url: webhookUrl,
      });

      logger.info(`Telegram webhook set to ${webhookUrl}`);
      return true;
    } catch (error) {
      logger.error(`Error setting Telegram webhook: ${error}`);
      return false;
    }
  }

  async getWebhookInfo(): Promise<any> {
    try {
      if (!config.telegram.botToken) {
        logger.warn('Telegram bot token not configured');
        return null;
      }

      const url = `${this.apiUrl}${config.telegram.botToken}/getWebhookInfo`;

      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      logger.error(`Error getting Telegram webhook info: ${error}`);
      return null;
    }
  }

  parseUpdate(update: TelegramUpdate): {
    user_id: number;
    chat_id: number;
    text: string;
  } | null {
    try {
      if (!update.message || !update.message.text) {
        return null;
      }

      return {
        user_id: update.message.from.id,
        chat_id: update.message.chat.id,
        text: update.message.text,
      };
    } catch (error) {
      logger.error(`Error parsing Telegram update: ${error}`);
      return null;
    }
  }
}

export const telegramService = new TelegramService();
