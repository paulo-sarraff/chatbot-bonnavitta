export interface MessageRequest {
  user_id: string;
  channel: 'telegram' | 'whatsapp';
  message: string;
}

export interface MessageResponse {
  user_id: string;
  response_text: string;
  chart_image: string | null;
  intent: string;
  timestamp: string;
}

export interface IntentClassification {
  intent: string;
  confidence: number;
  parameters: Record<string, any>;
}

export interface StoredProcedureResult {
  data: any[];
  count: number;
}

export interface ChartData {
  intent: string;
  data: any[];
  title: string;
}

export interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from: {
      id: number;
      is_bot: boolean;
      first_name: string;
      username?: string;
    };
    chat: {
      id: number;
      type: string;
      title?: string;
    };
    date: number;
    text: string;
  };
}

export interface WhatsAppMessage {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        messages?: Array<{
          from: string;
          id: string;
          timestamp: string;
          type: string;
          text?: {
            body: string;
          };
        }>;
        contacts?: Array<{
          profile: {
            name: string;
          };
          wa_id: string;
        }>;
      };
    }>;
  }>;
}

export interface VendaData {
  Data: string;
  TotalVendas: number;
  TicketMedio: number;
  Quantidade: number;
}

export interface ProdutoRanking {
  Posicao: number;
  NomeProduto: string;
  TotalVendas: number;
  Quantidade: number;
}

export interface VendedorPerformance {
  NomeVendedor: string;
  TotalVendas: number;
  Quantidade: number;
  TicketMedio: number;
}

export interface CategoriaVenda {
  NomeCategoria: string;
  TotalVendas: number;
  Quantidade: number;
  Percentual: number;
}
