import Groq from '@groq/sdk';
import config from '../config/index.js';
import logger from '../utils/logger.js';
import { IntentClassification } from '../models/schemas.js';

class GroqService {
  private client: Groq;

  constructor() {
    this.client = new Groq({
      apiKey: config.groq.apiKey,
    });
  }

  async classifyIntent(message: string): Promise<IntentClassification> {
    try {
      const systemPrompt = `Você é um assistente especializado em classificar intenções de perguntas sobre vendas.
      
Classifique a seguinte mensagem em uma das intenções abaixo e extraia parâmetros relevantes:

Intenções disponíveis:
1. vendas_por_periodo - Perguntas sobre vendas em um período específico
2. ranking_produtos - Perguntas sobre os produtos mais vendidos
3. ticket_medio - Perguntas sobre o ticket médio de vendas
4. vendas_por_vendedor - Perguntas sobre desempenho de vendedores
5. vendas_por_categoria - Perguntas sobre vendas por categoria

Responda em JSON com este formato:
{
  "intent": "nome_da_intencao",
  "confidence": 0.0-1.0,
  "parameters": {
    "data_inicio": "YYYY-MM-DD ou null",
    "data_fim": "YYYY-MM-DD ou null",
    "limite": número ou null,
    "vendedor": "nome ou null",
    "categoria": "nome ou null"
  }
}

Se não conseguir classificar, retorne confidence 0 e intent "unknown".`;

      const response = await this.client.chat.completions.create({
        model: config.groq.model,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: message,
          },
        ],
        temperature: 0.3,
        max_tokens: 500,
      });

      const content = response.choices[0]?.message?.content || '';
      const jsonMatch = content.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        logger.warn(`Failed to parse Groq response: ${content}`);
        return {
          intent: 'unknown',
          confidence: 0,
          parameters: {},
        };
      }

      const parsed = JSON.parse(jsonMatch[0]);
      logger.info(`Intent classified: ${parsed.intent} (confidence: ${parsed.confidence})`);

      return parsed;
    } catch (error) {
      logger.error('Error classifying intent:', error);
      throw error;
    }
  }

  async summarizeResults(intent: string, data: any[]): Promise<string> {
    try {
      const dataString = JSON.stringify(data, null, 2);

      const systemPrompt = `Você é um assistente que resume resultados de consultas de vendas em linguagem natural clara e concisa.
      
Resuma os dados fornecidos de forma amigável e profissional. Use formatação clara com valores em moeda (R$).`;

      const response = await this.client.chat.completions.create({
        model: config.groq.model,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: `Resuma os seguintes dados de ${intent}:\n\n${dataString}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      const summary = response.choices[0]?.message?.content || 'Não foi possível gerar um resumo.';
      logger.info(`Summary generated for intent: ${intent}`);

      return summary;
    } catch (error) {
      logger.error('Error summarizing results:', error);
      throw error;
    }
  }
}

export const groqService = new GroqService();
