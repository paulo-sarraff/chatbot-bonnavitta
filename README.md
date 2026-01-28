# 🤖 Chatbot BonnaVitta - Node.js Edition

Um assistente de vendas inteligente que permite gestores consultarem dados de vendas via **Telegram** e **WhatsApp** usando **linguagem natural**.

**Stack:** Node.js + Express + TypeScript + SQL Server + Groq AI

## ✨ Características

- ✅ **Processamento de Linguagem Natural** com Groq AI
- ✅ **Integração com Telegram** e **WhatsApp**
- ✅ **Banco de Dados Seguro** com SQL Server (Views + Stored Procedures)
- ✅ **Geração de Gráficos** profissionais em PNG (Puppeteer + Chart.js)
- ✅ **Pool de Conexões** para performance
- ✅ **TypeScript** para type safety
- ✅ **Logging Centralizado** com Winston
- ✅ **Tratamento robusto de erros**

## 🚀 Quick Start

### 1. Pré-requisitos

- Node.js 18+
- npm ou yarn
- SQL Server 2019+
- Groq API Key

### 2. Instalação

```bash
# Clonar projeto
git clone https://seu-repositorio.git
cd chatbot-bonnavitta-nodejs

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas credenciais
```

### 3. Criar Banco de Dados

```bash
# Criar banco de dados
sqlcmd -S localhost -U sa -P "YourPassword123!" -Q "CREATE DATABASE BonnaVitta"

# Executar scripts
sqlcmd -S localhost -U sa -P "YourPassword123!" -d BonnaVitta -i scripts/01_create_schema.sql
sqlcmd -S localhost -U sa -P "YourPassword123!" -d BonnaVitta -i scripts/02_seed_data.sql
```

### 4. Executar

```bash
# Desenvolvimento
npm run dev

# Build
npm run build

# Produção
npm start
```

### 5. Testar

```bash
# Health check
curl http://localhost:8000/api/chat/health

# Enviar mensagem
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_123",
    "channel": "telegram",
    "message": "Qual foi o total de vendas em janeiro?"
  }'
```

## 📁 Estrutura do Projeto

```
chatbot-bonnavitta-nodejs/
├── src/
│   ├── app.ts                    # Aplicação Express
│   ├── config/
│   │   ├── index.ts             # Configuração centralizada
│   │   └── database.ts          # Gerenciador de conexão
│   ├── controllers/
│   │   ├── chat.controller.ts
│   │   └── webhook.controller.ts
│   ├── routes/
│   │   ├── chat.routes.ts
│   │   └── webhook.routes.ts
│   ├── services/
│   │   ├── groq.service.ts
│   │   ├── intent-mapper.service.ts
│   │   ├── message-processor.service.ts
│   │   ├── chart.service.ts
│   │   ├── telegram.service.ts
│   │   └── whatsapp.service.ts
│   ├── models/
│   │   └── schemas.ts           # Interfaces TypeScript
│   └── utils/
│       └── logger.ts            # Winston logger
├── scripts/
│   ├── 01_create_schema.sql
│   └── 02_seed_data.sql
├── logs/
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## 🔌 API Endpoints

### Chat

**POST /api/chat/message**
```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_123",
    "channel": "telegram",
    "message": "Qual foi o total de vendas em janeiro?"
  }'
```

**GET /api/chat/health**
```bash
curl http://localhost:8000/api/chat/health
```

### Webhooks

**POST /webhook/telegram** - Recebe mensagens do Telegram
**GET /webhook/telegram/verify** - Verifica webhook
**POST /webhook/whatsapp** - Recebe mensagens do WhatsApp
**GET /webhook/whatsapp/verify** - Verifica webhook

## 📊 Intenções Suportadas

| Intenção | Exemplo | SP |
|---|---|---|
| vendas_por_periodo | "Vendas em janeiro?" | sp_GetVendasPorPeriodo |
| ranking_produtos | "Top 5 produtos?" | sp_GetRankingProdutos |
| ticket_medio | "Ticket médio?" | sp_GetTicketMedio |
| vendas_por_vendedor | "Vendas por vendedor?" | sp_GetVendasPorVendedor |
| vendas_por_categoria | "Vendas por categoria?" | sp_GetVendasPorCategoria |

## 🔐 Segurança

- ✅ Sem SQL dinâmico (apenas Stored Procedures)
- ✅ Sem exposição de tabelas (apenas Views)
- ✅ Pool de conexões com validação
- ✅ Logging de todas as operações
- ✅ Tratamento robusto de erros

## 🛠️ Tecnologias

- **Runtime:** Node.js 18+
- **Framework:** Express 4
- **Linguagem:** TypeScript 5
- **Banco de Dados:** SQL Server 2019+
- **IA:** Groq API (Mixtral 8x7b)
- **Gráficos:** Puppeteer + Chart.js
- **Integração:** Telegram Bot API, Meta Cloud API (WhatsApp)
- **Logging:** Winston
- **ORM:** mssql (native driver)

## 📝 Variáveis de Ambiente

```env
# API
NODE_ENV=development
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=true
LOG_LEVEL=info

# SQL Server
SQL_SERVER_HOST=localhost
SQL_SERVER_PORT=1433
SQL_SERVER_DATABASE=BonnaVitta
SQL_SERVER_USERNAME=sa
SQL_SERVER_PASSWORD=YourPassword123!

# Groq
GROQ_API_KEY=gsk_seu_api_key_aqui

# Telegram
TELEGRAM_BOT_TOKEN=seu_token_aqui
TELEGRAM_WEBHOOK_URL=https://seu-dominio.com/webhook/telegram

# WhatsApp
WHATSAPP_PHONE_NUMBER_ID=seu_phone_number_id
WHATSAPP_ACCESS_TOKEN=seu_access_token
WHATSAPP_WEBHOOK_VERIFY_TOKEN=seu_verify_token
```

## 📚 Documentação

- **SETUP_LOCAL.md** - Guia de instalação completo
- **TESTING_GUIDE.md** - Exemplos de testes
- **ANALISE_PYTHON_VS_NODEJS.md** - Comparação de stacks

## 🧪 Testes

```bash
# Executar testes
npm test

# Testes com coverage
npm test -- --coverage
```

## 📊 Logs

Os logs estão em:
- `logs/error.log` - Apenas erros
- `logs/combined.log` - Todos os eventos

```bash
# Ver logs em tempo real
tail -f logs/combined.log

# Buscar por erro
grep ERROR logs/error.log
```

## 🚀 Deploy

### Render

1. Faça push para GitHub
2. Conecte repositório no Render
3. Configure variáveis de ambiente
4. Deploy automático

### Azure

1. Crie um App Service
2. Configure SQL Database
3. Deploy via GitHub Actions

## 🐛 Troubleshooting

### Erro: "Cannot connect to database"

Verifique:
1. SQL Server está rodando
2. Credenciais em `.env` estão corretas
3. Banco de dados `BonnaVitta` existe

### Erro: "Groq API Key invalid"

Verifique:
1. Chave de API está correta
2. Chave está em `.env`
3. Chave não expirou

### Erro: "Port 8000 already in use"

Mude a porta em `.env`:
```
API_PORT=8001
```

## 📞 Suporte

- 📖 Leia a documentação
- 🧪 Veja exemplos de testes
- 🔍 Consulte os logs
- 💬 Verifique a seção Troubleshooting

## 📄 Licença

MIT

---

**Desenvolvido com ❤️ para BonnaVitta**

**Versão:** 0.1.0  
**Última atualização:** Janeiro 2025
