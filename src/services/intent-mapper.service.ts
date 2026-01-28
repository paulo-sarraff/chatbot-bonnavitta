import logger from '../utils/logger.js';
import { IntentClassification } from '../models/schemas.js';

interface IntentMapping {
  sp_name: string;
  required_params: string[];
  optional_params: string[];
}

class IntentMapperService {
  private intentMap: Record<string, IntentMapping> = {
    vendas_por_periodo: {
      sp_name: 'sp_GetVendasPorPeriodo',
      required_params: ['data_inicio', 'data_fim'],
      optional_params: [],
    },
    ranking_produtos: {
      sp_name: 'sp_GetRankingProdutos',
      required_params: ['limite'],
      optional_params: ['data_inicio', 'data_fim'],
    },
    ticket_medio: {
      sp_name: 'sp_GetTicketMedio',
      required_params: ['data_inicio', 'data_fim'],
      optional_params: [],
    },
    vendas_por_vendedor: {
      sp_name: 'sp_GetVendasPorVendedor',
      required_params: ['data_inicio', 'data_fim'],
      optional_params: ['vendedor'],
    },
    vendas_por_categoria: {
      sp_name: 'sp_GetVendasPorCategoria',
      required_params: ['data_inicio', 'data_fim'],
      optional_params: ['categoria'],
    },
  };

  getStoredProcedure(intent: string): string | null {
    const mapping = this.intentMap[intent];
    if (!mapping) {
      logger.warn(`No stored procedure mapping found for intent: ${intent}`);
      return null;
    }
    return mapping.sp_name;
  }

  validateAndEnrichParameters(
    classification: IntentClassification
  ): IntentClassification {
    const intent = classification.intent;
    const mapping = this.intentMap[intent];

    if (!mapping) {
      logger.warn(`Cannot validate parameters for unknown intent: ${intent}`);
      return classification;
    }

    // Enriquecer parâmetros com datas padrão se necessário
    const enriched = { ...classification.parameters };

    if (mapping.required_params.includes('data_inicio') && !enriched.data_inicio) {
      enriched.data_inicio = this.getFirstDayOfMonth(new Date());
    }

    if (mapping.required_params.includes('data_fim') && !enriched.data_fim) {
      enriched.data_fim = this.getLastDayOfMonth(new Date());
    }

    if (mapping.required_params.includes('limite') && !enriched.limite) {
      enriched.limite = 5;
    }

    logger.info(`Parameters enriched for intent: ${intent}`, enriched);

    return {
      ...classification,
      parameters: enriched,
    };
  }

  private getFirstDayOfMonth(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}-01`;
  }

  private getLastDayOfMonth(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const lastDay = new Date(year, date.getMonth() + 1, 0).getDate();
    return `${year}-${month}-${String(lastDay).padStart(2, '0')}`;
  }

  parseDateRelative(text: string): { data_inicio: string; data_fim: string } | null {
    const today = new Date();
    let startDate: Date | null = null;
    let endDate: Date | null = null;

    // Últimos 30 dias
    if (/último\s+m[êe]s|m[êe]s\s+passado|últimos\s+30\s+dias/i.test(text)) {
      startDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
      endDate = today;
    }
    // Este mês
    else if (/este\s+m[êe]s|m[êe]s\s+atual/i.test(text)) {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = today;
    }
    // Mês passado
    else if (/m[êe]s\s+anterior/i.test(text)) {
      startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      endDate = new Date(today.getFullYear(), today.getMonth(), 0);
    }
    // Este ano
    else if (/este\s+ano|ano\s+atual/i.test(text)) {
      startDate = new Date(today.getFullYear(), 0, 1);
      endDate = today;
    }
    // Ontem
    else if (/ontem/i.test(text)) {
      startDate = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      endDate = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    }
    // Hoje
    else if (/hoje/i.test(text)) {
      startDate = today;
      endDate = today;
    }
    // Últimos 7 dias
    else if (/última\s+semana|últimos\s+7\s+dias/i.test(text)) {
      startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      endDate = today;
    }

    if (startDate && endDate) {
      return {
        data_inicio: this.formatDate(startDate),
        data_fim: this.formatDate(endDate),
      };
    }

    return null;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

export const intentMapperService = new IntentMapperService();
