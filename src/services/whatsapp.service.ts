import axios from 'axios';
import config from '../config/index.js';
import logger from '../utils/logger.js';
import { WhatsAppMessage } from '../models/schemas.js';

class WhatsAppService {
  private apiUrl = 'https://graph.instagram.com/v18.0';

  async sendMessage(recipientPhone: string, messageText: string): Promise<boolean> {
    try {
      if (!config.whatsapp.accessToken || !config.whatsapp.phoneNumberId) {
        logger.warn('WhatsApp credentials not configured');
        return false;
      }

      const url = `${this.apiUrl}/${config.whatsapp.phoneNumberId}/messages`;

      await axios.post(
        url,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: recipientPhone.replace(/\D/g, ''),
          type: 'text',
          text: {
            body: messageText,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${config.whatsapp.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      logger.info(`Message sent to WhatsApp ${recipientPhone}`);
      return true;
    } catch (error) {
      logger.error(`Error sending message to WhatsApp: ${error}`);
      return false;
    }
  }

  async sendImage(
    recipientPhone: string,
    imageBuffer: Buffer,
    caption?: string
  ): Promise<boolean> {
    try {
      if (!config.whatsapp.accessToken || !config.whatsapp.phoneNumberId) {
        logger.warn('WhatsApp credentials not configured');
        return false;
      }

      // Para enviar imagem via WhatsApp, é necessário fazer upload primeiro
      // Esta é uma implementação simplificada que assume URL pública
      // Em produção, você precisaria fazer upload para um servidor e obter a URL

      logger.warn('Image upload not fully implemented for WhatsApp');
      return false;
    } catch (error) {
      logger.error(`Error sending image to WhatsApp: ${error}`);
      return false;
    }
  }

  verifyWebhook(token: string, challenge: string): string | null {
    try {
      if (token !== config.whatsapp.webhookVerifyToken) {
        logger.warn('Invalid WhatsApp webhook verification token');
        return null;
      }

      logger.info('WhatsApp webhook verified');
      return challenge;
    } catch (error) {
      logger.error(`Error verifying WhatsApp webhook: ${error}`);
      return null;
    }
  }

  parseWebhook(data: WhatsAppMessage): {
    phone: string;
    name: string;
    message_text: string;
  } | null {
    try {
      if (!data.entry || !data.entry[0]) {
        return null;
      }

      const entry = data.entry[0];
      const changes = entry.changes?.[0];

      if (!changes || !changes.value) {
        return null;
      }

      const value = changes.value;
      const message = value.messages?.[0];
      const contact = value.contacts?.[0];

      if (!message || !contact) {
        return null;
      }

      return {
        phone: message.from,
        name: contact.profile.name,
        message_text: message.text?.body || '',
      };
    } catch (error) {
      logger.error(`Error parsing WhatsApp webhook: ${error}`);
      return null;
    }
  }
}

export const whatsappService = new WhatsAppService();
