import sql from 'mssql';
import { getDatabase } from '../config/database.js';
import logger from '../utils/logger.js';
import { groqService } from './groq.service.js';
import { intentMapperService } from './intent-mapper.service.js';
import { MessageResponse, StoredProcedureResult } from '../models/schemas.js';

class MessageProcessorService {
  async processMessage(
    userId: string,
    channel: string,
    message: string
  ): Promise<MessageResponse> {
    const timestamp = new Date().toISOString();

    try {
      logger.info(`Processing message from ${userId} via ${channel}: ${message}`);

      // 1. Classificar intenção
      const classification = await groqService.classifyIntent(message);

      if (classification.confidence < 0.5) {
        logger.warn(`Low confidence classification: ${classification.confidence}`);
        return {
          user_id: userId,
          response_text:
            'Desculpe, não consegui entender sua pergunta. Tente perguntar sobre vendas, produtos ou desempenho de vendedores.',
          chart_image: null,
          intent: 'unknown',
          timestamp,
        };
      }

      // 2. Enriquecer parâmetros
      const enrichedClassification = intentMapperService.validateAndEnrichParameters(
        classification
      );

      // 3. Buscar SP
      const spName = intentMapperService.getStoredProcedure(enrichedClassification.intent);

      if (!spName) {
        return {
          user_id: userId,
          response_text: 'Desculpe, não consegui processar essa consulta.',
          chart_image: null,
          intent: 'unknown',
          timestamp,
        };
      }

      // 4. Executar SP
      const result = await this.executeStoredProcedure(
        spName,
        enrichedClassification.parameters
      );

      if (result.count === 0) {
        return {
          user_id: userId,
          response_text: 'Nenhum dado encontrado para sua consulta.',
          chart_image: null,
          intent: enrichedClassification.intent,
          timestamp,
        };
      }

      // 5. Gerar resumo
      const summary = await groqService.summarizeResults(
        enrichedClassification.intent,
        result.data
      );

      logger.info(`Message processed successfully for ${userId}`);

      return {
        user_id: userId,
        response_text: summary,
        chart_image: null, // Implementar geração de gráficos na Fase 3
        intent: enrichedClassification.intent,
        timestamp,
      };
    } catch (error) {
      logger.error(`Error processing message: ${error}`);
      return {
        user_id: userId,
        response_text:
          'Desculpe, ocorreu um erro ao processar sua solicitação. Tente novamente.',
        chart_image: null,
        intent: 'error',
        timestamp,
      };
    }
  }

  private async executeStoredProcedure(
    spName: string,
    parameters: Record<string, any>
  ): Promise<StoredProcedureResult> {
    try {
      const db = await getDatabase();
      const request = new sql.Request(db);

      // Adicionar parâmetros
      for (const [key, value] of Object.entries(parameters)) {
        if (value !== null && value !== undefined) {
          if (typeof value === 'number') {
            request.input(key, sql.Int, value);
          } else if (typeof value === 'string') {
            request.input(key, sql.VarChar, value);
          } else {
            request.input(key, sql.VarChar, String(value));
          }
        }
      }

      logger.info(`Executing stored procedure: ${spName}`, parameters);

      const result = await request.execute(spName);

      logger.info(`Stored procedure executed: ${spName} (${result.recordset.length} rows)`);

      return {
        data: result.recordset,
        count: result.recordset.length,
      };
    } catch (error) {
      logger.error(`Error executing stored procedure ${spName}:`, error);
      throw error;
    }
  }
}

export const messageProcessorService = new MessageProcessorService();
