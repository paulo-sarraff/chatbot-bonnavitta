import { Router } from 'express';
import { chatController } from '../controllers/chat.controller.js';

const router = Router();

/**
 * POST /api/chat/message
 * Recebe uma mensagem e retorna a resposta processada
 */
router.post('/message', (req, res) => chatController.sendMessage(req, res));

/**
 * GET /api/chat/health
 * Verifica a saúde da API e conexão com banco de dados
 */
router.get('/health', (req, res) => chatController.healthCheckEndpoint(req, res));

export default router;
