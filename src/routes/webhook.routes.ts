import { Router } from 'express';
import { webhookController } from '../controllers/webhook.controller.js';

const router = Router();

/**
 * POST /webhook/telegram
 * Webhook para receber mensagens do Telegram
 */
router.post('/telegram', (req, res) => webhookController.telegramWebhook(req, res));

/**
 * GET /webhook/telegram/verify
 * Verificação de webhook do Telegram
 */
router.get('/telegram/verify', (req, res) => webhookController.telegramVerify(req, res));

/**
 * POST /webhook/whatsapp
 * Webhook para receber mensagens do WhatsApp
 */
router.post('/whatsapp', (req, res) => webhookController.whatsappWebhook(req, res));

/**
 * GET /webhook/whatsapp/verify
 * Verificação de webhook do WhatsApp
 */
router.get('/whatsapp/verify', (req, res) => webhookController.whatsappVerify(req, res));

export default router;
