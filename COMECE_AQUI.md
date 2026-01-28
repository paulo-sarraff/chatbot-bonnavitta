# 🚀 COMECE AQUI - Guia Rápido de Início

Bem-vindo ao **Chatbot BonnaVitta em Node.js**! Este documento guia você através dos primeiros passos.

## ⚡ Resumo Rápido (5 minutos)

Se você já tem **SQL Server**, **Node.js** e **Groq API Key**, siga estes passos:

```bash
# 1. Descompactar/clonar projeto
cd chatbot-bonnavitta-nodejs

# 2. Instalar dependências
npm install

# 3. Configurar .env
cp .env.example .env
# Editar .env com suas credenciais

# 4. Criar banco de dados
sqlcmd -S localhost -U sa -P "YourPassword123!" -d BonnaVitta -i scripts/01_create_schema.sql
sqlcmd -S localhost -U sa -P "YourPassword123!" -d BonnaVitta -i scripts/02_seed_data.sql

# 5. Executar API
npm run dev

# 6. Testar
# Abra: http://localhost:8000/api/chat/health
```

## 📚 Documentação Completa

Se você é novo no projeto, leia nesta ordem:

1. **[README.md](README.md)** - Visão geral do projeto
2. **[SETUP_LOCAL.md](SETUP_LOCAL.md)** - Instalação completa (passo a passo)
3. **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - Como testar a API

## 🎯 Checklist de Configuração

### ✅ Pré-requisitos

- [ ] Node.js 18+ instalado
- [ ] SQL Server 2019+ instalado
- [ ] Groq API Key obtida em https://console.groq.com/keys
- [ ] Git instalado (opcional)

### ✅ Instalação

- [ ] Projeto clonado/descompactado
- [ ] Dependências instaladas (`npm install`)
- [ ] Arquivo `.env` configurado

### ✅ Banco de Dados

- [ ] Banco `BonnaVitta` criado
- [ ] Schema criado (tabelas, views, SPs)
- [ ] Dados de exemplo inseridos

### ✅ API

- [ ] API iniciada sem erros
- [ ] Health check retorna "connected"
- [ ] Endpoints respondendo corretamente

### ✅ Testes

- [ ] Teste 1: Health Check ✓
- [ ] Teste 2: Vendas por Período ✓
- [ ] Teste 3: Ranking de Produtos ✓

## 🔍 Verificação Rápida

### Teste 1: API está rodando?

```bash
curl http://localhost:8000/
```

Resposta esperada:
```json
{
  "message": "Bem-vindo ao Chatbot BonnaVitta",
  "version": "0.1.0"
}
```

### Teste 2: Banco de dados está conectado?

```bash
curl http://localhost:8000/api/chat/health
```

Resposta esperada:
```json
{
  "status": "ok",
  "api": "running",
  "database": "connected"
}
```

### Teste 3: Processamento de mensagem?

```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_123",
    "channel": "telegram",
    "message": "Qual foi o total de vendas em janeiro?"
  }'
```

Resposta esperada:
```json
{
  "user_id": "user_123",
  "response_text": "No mês de janeiro, as vendas totalizaram R$ 15.000,00...",
  "intent": "vendas_por_periodo"
}
```

## 🆘 Problemas Comuns

### ❌ "Cannot connect to database"

**Solução:**
1. Verifique se SQL Server está rodando
2. Verifique credenciais em `.env`
3. Teste com: `sqlcmd -S localhost -U sa -P "YourPassword123!"`

### ❌ "Groq API Key invalid"

**Solução:**
1. Obtenha nova chave em https://console.groq.com/keys
2. Atualize em `.env`
3. Reinicie a API

### ❌ "Port 8000 already in use"

**Solução:**
1. Mude porta em `.env`: `API_PORT=8001`
2. Ou mate processo: `lsof -i :8000 | kill -9`

Veja [SETUP_LOCAL.md](SETUP_LOCAL.md) para mais troubleshooting.

## 📁 Estrutura do Projeto

```
chatbot-bonnavitta-nodejs/
├── src/                    # Código-fonte
│   ├── app.ts             # Aplicação Express
│   ├── config/            # Configuração
│   ├── controllers/       # Controllers
│   ├── routes/            # Routers
│   ├── services/          # Lógica de negócio
│   ├── models/            # Interfaces TypeScript
│   └── utils/             # Utilidades
├── scripts/               # Scripts SQL
├── logs/                  # Logs da aplicação
├── .env.example           # Exemplo de variáveis
├── package.json           # Dependências
├── tsconfig.json          # Configuração TypeScript
├── README.md              # Documentação principal
├── SETUP_LOCAL.md         # Guia de instalação
├── TESTING_GUIDE.md       # Guia de testes
└── COMECE_AQUI.md        # Este arquivo
```

## 🎓 Fluxo de Aprendizado

1. **Entender a arquitetura:** Leia [README.md](README.md)
2. **Instalar localmente:** Siga [SETUP_LOCAL.md](SETUP_LOCAL.md)
3. **Testar endpoints:** Use [TESTING_GUIDE.md](TESTING_GUIDE.md)
4. **Explorar código:** Leia os arquivos em `src/`
5. **Customizar:** Modifique conforme necessário

## 🚀 Próximos Passos

Após configurar tudo:

1. **Testar com Telegram:** Configure webhook e teste com bot real
2. **Testar com WhatsApp:** Configure Meta Cloud API
3. **Adicionar Stored Procedures:** Estenda com novas consultas
4. **Customizar Gráficos:** Ajuste cores e estilos
5. **Deploy:** Siga instruções para Render/Azure

## 📞 Precisa de Ajuda?

1. Leia [SETUP_LOCAL.md](SETUP_LOCAL.md) - Guia completo
2. Consulte [TESTING_GUIDE.md](TESTING_GUIDE.md) - Exemplos de testes
3. Verifique logs em `logs/`
4. Procure a seção Troubleshooting

## ✨ Características Principais

✅ Processamento de linguagem natural com Groq AI
✅ Integração com Telegram e WhatsApp
✅ Banco de dados seguro com SQL Server
✅ Geração de gráficos em PNG
✅ API REST com Express
✅ TypeScript para type safety
✅ Logging centralizado com Winston
✅ Tratamento robusto de erros

## 📊 Intenções Suportadas

- 📈 Vendas por Período
- 🏆 Ranking de Produtos
- 💰 Ticket Médio
- 👥 Vendas por Vendedor
- 🏷️ Vendas por Categoria

## 🎯 Exemplo de Uso

**Pergunta:** "Qual foi o total de vendas em janeiro?"

**Processo:**
1. Groq classifica como "vendas_por_periodo"
2. Intent Mapper extrai datas (01/01 a 31/01)
3. SQL Server executa `sp_GetVendasPorPeriodo`
4. Groq gera resumo em linguagem natural
5. Resposta: "No mês de janeiro, as vendas totalizaram R$ 15.000,00..."

## 🎉 Bom Começo!

Você está pronto para começar! Siga o checklist acima e boa sorte! 🚀

**Dúvidas?** Consulte a documentação ou verifique os logs.

---

**Versão:** 0.1.0  
**Última atualização:** Janeiro 2025
