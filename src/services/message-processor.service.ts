import sql from 'mssql';
import { getDatabase } from '../config/database';
import logger from '../utils/logger';
import { groqService } from './groq.service';
import { intentMapperService } from './intent-mapper.service';
import { MessageResponse, StoredProcedureResult } from '../models/schemas';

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

      // Mapear parâmetros de snake_case para PascalCase (padrão SQL Server)
      const parameterMapping: Record<string, string> = {
        'data_inicio': 'DataInicio',
        'data_fim': 'DataFim',
        'limite': 'Limite',
        'vendedor': 'Vendedor',
        'categoria': 'Categoria',
      };

      // Adicionar parâmetros com mapeamento correto
      for (const [key, value] of Object.entries(parameters)) {
        if (value !== null && value !== undefined) {
          // Usar nome mapeado ou original se não existir mapeamento
          const sqlParamName = parameterMapping[key] || this.toPascalCase(key);
          
          if (typeof value === 'number') {
            request.input(sqlParamName, sql.Int, value);
          } else if (typeof value === 'string') {
            request.input(sqlParamName, sql.DateTime, value);
          } else {
            request.input(sqlParamName, sql.VarChar, String(value));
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

  private toPascalCase(str: string): string {
    return str
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');
  }
}

export const messageProcessorService = new MessageProcessorService();
