# 📋 Guia de Testes da API

## Índice

1. [Testes Básicos](#testes-básicos)
2. [Testes com cURL](#testes-com-curl)
3. [Testes com Postman](#testes-com-postman)
4. [Testes de Intenções](#testes-de-intenções)
5. [Análise de Respostas](#análise-de-respostas)

---

## Testes Básicos

### 1. Verificar se a API está rodando

**URL:** http://localhost:8000/

**Resposta esperada:**
```json
{
  "message": "Bem-vindo ao Chatbot BonnaVitta",
  "version": "0.1.0",
  "docs": "/docs",
  "health": "/api/chat/health"
}
```

### 2. Health Check

**URL:** http://localhost:8000/api/chat/health

**Resposta esperada (tudo OK):**
```json
{
  "status": "ok",
  "api": "running",
  "database": "connected",
  "timestamp": "2025-01-27T12:00:00.000Z"
}
```

**Resposta esperada (BD desconectado):**
```json
{
  "status": "error",
  "api": "running",
  "database": "disconnected",
  "timestamp": "2025-01-27T12:00:00.000Z"
}
```

---

## Testes com cURL

### Teste 1: Vendas por Período

```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_001",
    "channel": "telegram",
    "message": "Qual foi o total de vendas em janeiro?"
  }'
```

**Resposta esperada:**
```json
{
  "user_id": "user_001",
  "response_text": "No mês de janeiro, as vendas totalizaram R$ 15.000,00 com um ticket médio de R$ 3.000,00. Foram 10 transações realizadas.",
  "chart_image": null,
  "intent": "vendas_por_periodo",
  "timestamp": "2025-01-27T12:00:00.000Z"
}
```

### Teste 2: Ranking de Produtos

```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_002",
    "channel": "telegram",
    "message": "Quais são os 5 produtos mais vendidos?"
  }'
```

### Teste 3: Ticket Médio

```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_003",
    "channel": "telegram",
    "message": "Qual é o ticket médio?"
  }'
```

### Teste 4: Vendas por Vendedor

```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_004",
    "channel": "telegram",
    "message": "Como estão as vendas por vendedor?"
  }'
```

### Teste 5: Vendas por Categoria

```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_005",
    "channel": "telegram",
    "message": "Qual categoria vendeu mais?"
  }'
```

### Teste 6: Datas Relativas

```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_006",
    "channel": "telegram",
    "message": "Qual foi o total de vendas no último mês?"
  }'
```

### Teste 7: Mensagem Inválida

```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_007",
    "channel": "telegram",
    "message": "Como está o tempo hoje?"
  }'
```

**Resposta esperada:**
```json
{
  "user_id": "user_007",
  "response_text": "Desculpe, não consegui entender sua pergunta. Tente perguntar sobre vendas, produtos ou desempenho de vendedores.",
  "chart_image": null,
  "intent": "unknown",
  "timestamp": "2025-01-27T12:00:00.000Z"
}
```

### Teste 8: Canal Inválido

```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_008",
    "channel": "facebook",
    "message": "Qual foi o total de vendas?"
  }'
```

**Resposta esperada:**
```json
{
  "error": "Invalid channel. Use 'telegram' or 'whatsapp'."
}
```

---

## Testes com Postman

### 1. Importar Collection

**Criar nova Collection:**
1. Abra Postman
2. Clique em "Collections" → "New"
3. Nome: "Chatbot BonnaVitta"

### 2. Criar Requisições

**Request 1: Health Check**
- **Method:** GET
- **URL:** http://localhost:8000/api/chat/health
- **Clique:** Send

**Request 2: Vendas por Período**
- **Method:** POST
- **URL:** http://localhost:8000/api/chat/message
- **Headers:** Content-Type: application/json
- **Body (raw JSON):**
```json
{
  "user_id": "user_001",
  "channel": "telegram",
  "message": "Qual foi o total de vendas em janeiro?"
}
```
- **Clique:** Send

**Request 3: Ranking de Produtos**
- **Method:** POST
- **URL:** http://localhost:8000/api/chat/message
- **Headers:** Content-Type: application/json
- **Body (raw JSON):**
```json
{
  "user_id": "user_002",
  "channel": "telegram",
  "message": "Top 5 produtos mais vendidos"
}
```
- **Clique:** Send

---

## Testes de Intenções

### Matriz de Testes

| Intenção | Mensagem de Teste | Parâmetros Esperados | Stored Procedure |
|---|---|---|---|
| vendas_por_periodo | "Vendas em janeiro?" | data_inicio, data_fim | sp_GetVendasPorPeriodo |
| ranking_produtos | "Top 5 produtos?" | limite=5 | sp_GetRankingProdutos |
| ticket_medio | "Ticket médio?" | data_inicio, data_fim | sp_GetTicketMedio |
| vendas_por_vendedor | "Vendas por vendedor?" | data_inicio, data_fim | sp_GetVendasPorVendedor |
| vendas_por_categoria | "Vendas por categoria?" | data_inicio, data_fim | sp_GetVendasPorCategoria |

### Variações de Perguntas

**Vendas por Período:**
- "Qual foi o total de vendas em janeiro?"
- "Vendas do mês passado?"
- "Quanto vendemos este ano?"
- "Vendas de 2025-01-01 a 2025-01-31?"

**Ranking de Produtos:**
- "Quais são os 5 produtos mais vendidos?"
- "Top 10 produtos?"
- "Produtos mais vendidos?"
- "Ranking de produtos?"

**Ticket Médio:**
- "Qual é o ticket médio?"
- "Ticket médio do mês?"
- "Qual o ticket médio em janeiro?"

**Vendas por Vendedor:**
- "Como estão as vendas por vendedor?"
- "Vendas de cada vendedor?"
- "Desempenho dos vendedores?"

**Vendas por Categoria:**
- "Qual categoria vendeu mais?"
- "Vendas por categoria?"
- "Qual é a categoria com maior venda?"

---

## Análise de Respostas

### Estrutura da Resposta

```json
{
  "user_id": "string",           // ID do usuário
  "response_text": "string",     // Resposta em linguagem natural
  "chart_image": null,           // Imagem do gráfico (ainda não implementado)
  "intent": "string",            // Intenção classificada
  "timestamp": "datetime"        // Timestamp da resposta
}
```

### Verificar Logs

Os logs estão em `logs/`:

```bash
# Ver últimas linhas do log
tail -f logs/combined.log

# Buscar por erro
grep ERROR logs/error.log

# Buscar por intenção específica
grep "vendas_por_periodo" logs/combined.log
```

### Métricas de Sucesso

✅ **Health Check:** Status "ok" e database "connected"
✅ **Intenção Classificada:** confidence > 0.5
✅ **Parâmetros Validados:** Sem erros de validação
✅ **Query Executada:** Dados retornados com sucesso
✅ **Resumo Gerado:** Resposta em linguagem natural clara

### Troubleshooting de Testes

**Problema:** Resposta vazia
- Verifique se SQL Server está rodando
- Verifique logs em `logs/`

**Problema:** Intenção "unknown"
- Confidence da Groq < 0.5
- Tente reformular a pergunta
- Verifique se Groq API Key está correta

**Problema:** Erro de conexão
- Verifique se API está rodando em http://localhost:8000
- Verifique firewall
- Verifique porta 8000

---

## Próximos Passos

1. **Testes de Carga:** Use ferramentas como `autocannon` para testar performance
2. **Testes de Integração:** Teste com Telegram/WhatsApp reais
3. **Testes de Segurança:** Valide inputs e outputs
4. **Testes de Confiabilidade:** Teste com dados extremos

**Boa sorte nos testes! 🚀**
