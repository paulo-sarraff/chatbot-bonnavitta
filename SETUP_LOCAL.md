# 🚀 Guia Completo de Instalação e Execução Local

## Índice

1. [Pré-requisitos](#pré-requisitos)
2. [Instalação do SQL Server](#instalação-do-sql-server)
3. [Instalação do Node.js](#instalação-do-nodejs)
4. [Configuração do Projeto](#configuração-do-projeto)
5. [Criação do Banco de Dados](#criação-do-banco-de-dados)
6. [Obtenção de Credenciais](#obtenção-de-credenciais)
7. [Execução da API](#execução-da-api)
8. [Testes da API](#testes-da-api)
9. [Troubleshooting](#troubleshooting)

---

## Pré-requisitos

Antes de começar, certifique-se de ter:

- **Windows 10/11**, **macOS** ou **Linux** (Ubuntu 20.04+)
- **Acesso à internet** (para baixar dependências)
- **Pelo menos 4GB de RAM**
- **2GB de espaço em disco**

---

## Instalação do SQL Server

### Windows

#### Opção 1: SQL Server Express (Recomendado)

1. **Baixar SQL Server Express:**
   - Acesse: https://www.microsoft.com/en-us/sql-server/sql-server-downloads
   - Clique em "Download now" para SQL Server 2022 Express
   - Execute o instalador

2. **Durante a instalação:**
   - Escolha "Custom" para instalação personalizada
   - Selecione "Database Engine Services"
   - Na configuração, defina:
     - **Authentication Mode:** Mixed (SQL Server and Windows Authentication)
     - **SA Password:** `YourPassword123!`

3. **Instalar SQL Server Management Studio (SSMS):**
   - Após SQL Server Express, clique em "Install SSMS"
   - Ou baixe em: https://learn.microsoft.com/en-us/sql/ssms/download-sql-server-management-studio-ssms

4. **Verificar instalação:**
   - Abra SSMS
   - Conecte com:
     - **Server name:** `localhost` ou `.\SQLEXPRESS`
     - **Authentication:** SQL Server Authentication
     - **Login:** `sa`
     - **Password:** `YourPassword123!`

#### Opção 2: Docker

```bash
docker pull mcr.microsoft.com/mssql/server:2022-latest

docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=YourPassword123!" \
  -p 1433:1433 \
  --name sqlserver \
  -d mcr.microsoft.com/mssql/server:2022-latest
```

### macOS

```bash
# Instalar via Homebrew
brew install azure-data-studio

# Ou usar Docker
docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=YourPassword123!" \
  -p 1433:1433 \
  --name sqlserver \
  -d mcr.microsoft.com/mssql/server:2022-latest
```

### Linux (Ubuntu)

```bash
# Adicionar repositório
wget -qO- https://packages.microsoft.com/keys/microsoft.asc | sudo apt-key add -
sudo add-apt-repository "$(wget -qO- https://packages.microsoft.com/config/ubuntu/$(lsb_release -rs)/mssql-server-2022.list)"

# Instalar
sudo apt-get update
sudo apt-get install -y mssql-server

# Configurar
sudo /opt/mssql/bin/mssql-conf setup

# Iniciar
sudo systemctl start mssql-server

# Instalar ferramentas de cliente
curl https://packages.microsoft.com/keys/microsoft.asc | sudo apt-key add -
sudo add-apt-repository "$(wget -qO- https://packages.microsoft.com/config/ubuntu/$(lsb_release -rs)/prod.list)"
sudo apt-get update
sudo apt-get install -y mssql-tools unixodbc-dev
```

---

## Instalação do Node.js

### Windows

1. **Baixar Node.js:**
   - Acesse: https://nodejs.org/
   - Baixe **Node.js 18 LTS** ou superior
   - Execute o instalador

2. **Verificar instalação:**
   ```bash
   node --version
   npm --version
   ```

### macOS

```bash
# Instalar via Homebrew
brew install node@18

# Verificar
node --version
npm --version
```

### Linux (Ubuntu)

```bash
# Atualizar pacotes
sudo apt-get update
sudo apt-get upgrade -y

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verificar
node --version
npm --version
```

---

## Configuração do Projeto

### 1. Clonar ou Baixar o Projeto

```bash
# Se estiver em um repositório Git
git clone https://seu-repositorio.git
cd chatbot-bonnavitta-nodejs

# Ou descompacte o arquivo ZIP
cd chatbot-bonnavitta-nodejs
```

### 2. Instalar Dependências

```bash
# Instalar dependências
npm install

# Ou com yarn
yarn install
```

### 3. Configurar Variáveis de Ambiente

```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar .env com suas credenciais
# Use seu editor favorito (VSCode, Notepad, nano, etc.)
```

**Exemplo de .env configurado:**
```
NODE_ENV=development
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=true
LOG_LEVEL=info

SQL_SERVER_HOST=localhost
SQL_SERVER_PORT=1433
SQL_SERVER_DATABASE=BonnaVitta
SQL_SERVER_USERNAME=sa
SQL_SERVER_PASSWORD=YourPassword123!

GROQ_API_KEY=gsk_seu_api_key_aqui

TELEGRAM_BOT_TOKEN=seu_token_aqui
TELEGRAM_WEBHOOK_URL=https://seu-dominio.com/webhook/telegram

WHATSAPP_PHONE_NUMBER_ID=seu_phone_number_id
WHATSAPP_ACCESS_TOKEN=seu_access_token
WHATSAPP_WEBHOOK_VERIFY_TOKEN=seu_verify_token
```

---

## Criação do Banco de Dados

### Passo 1: Criar Banco de Dados

**Opção A: Usando SQL Server Management Studio (SSMS)**

1. Abra SSMS
2. Conecte com credenciais (sa / YourPassword123!)
3. Clique com botão direito em "Databases"
4. Selecione "New Database"
5. Nome: `BonnaVitta`
6. Clique OK

**Opção B: Usando sqlcmd**

```bash
sqlcmd -S localhost -U sa -P "YourPassword123!" -Q "CREATE DATABASE BonnaVitta"
```

### Passo 2: Criar Schema, Views e Stored Procedures

**Opção A: Usando SSMS**

1. Abra SSMS
2. Conecte ao SQL Server
3. Abra o arquivo `scripts/01_create_schema.sql`
4. Clique "Execute" (ou F5)
5. Abra o arquivo `scripts/02_seed_data.sql`
6. Clique "Execute"

**Opção B: Usando sqlcmd**

```bash
# Windows
sqlcmd -S localhost -U sa -P "YourPassword123!" -d BonnaVitta -i scripts\01_create_schema.sql
sqlcmd -S localhost -U sa -P "YourPassword123!" -d BonnaVitta -i scripts\02_seed_data.sql

# Linux/macOS
sqlcmd -S localhost -U sa -P "YourPassword123!" -d BonnaVitta -i scripts/01_create_schema.sql
sqlcmd -S localhost -U sa -P "YourPassword123!" -d BonnaVitta -i scripts/02_seed_data.sql
```

### Passo 3: Verificar Criação

```bash
sqlcmd -S localhost -U sa -P "YourPassword123!" -d BonnaVitta

# No prompt sqlcmd, execute:
SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES;
GO

# Deve listar as tabelas: Vendedores, Clientes, Produtos, Vendas
```

---

## Obtenção de Credenciais

### Groq API Key

1. Acesse: https://console.groq.com/keys
2. Faça login com sua conta Google ou crie uma
3. Clique em "Create API Key"
4. Copie a chave
5. Cole em `.env`:
   ```
   GROQ_API_KEY=gsk_seu_api_key_aqui
   ```

### Telegram Bot Token (Opcional)

1. Abra Telegram
2. Procure por `@BotFather`
3. Envie `/newbot`
4. Siga as instruções
5. Copie o token fornecido
6. Cole em `.env`:
   ```
   TELEGRAM_BOT_TOKEN=seu_token_aqui
   ```

### WhatsApp (Opcional)

1. Acesse: https://business.facebook.com
2. Crie uma conta de negócio
3. Vá para "App Management"
4. Crie uma aplicação WhatsApp Business
5. Gere um token de acesso
6. Copie o Phone Number ID
7. Cole em `.env`:
   ```
   WHATSAPP_PHONE_NUMBER_ID=seu_phone_number_id
   WHATSAPP_ACCESS_TOKEN=seu_access_token
   WHATSAPP_WEBHOOK_VERIFY_TOKEN=seu_verify_token
   ```

---

## Execução da API

### 1. Iniciar a API

```bash
# Desenvolvimento (com auto-reload)
npm run dev

# Build
npm run build

# Produção
npm start
```

### 2. Você deve ver

```
ℹ Server running on http://0.0.0.0:8000
ℹ Environment: development
ℹ Debug: true
```

### 3. Acessar a API

- **Root:** http://localhost:8000/
- **Health:** http://localhost:8000/api/chat/health

---

## Testes da API

### Teste 1: Health Check

```bash
curl http://localhost:8000/api/chat/health
```

**Resposta esperada:**
```json
{
  "status": "ok",
  "api": "running",
  "database": "connected",
  "timestamp": "2025-01-27T12:00:00.000Z"
}
```

### Teste 2: Enviar Mensagem

```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_123",
    "channel": "telegram",
    "message": "Qual foi o total de vendas em janeiro?"
  }'
```

**Resposta esperada:**
```json
{
  "user_id": "user_123",
  "response_text": "No mês de janeiro, as vendas totalizaram R$ 15.000,00...",
  "chart_image": null,
  "intent": "vendas_por_periodo",
  "timestamp": "2025-01-27T12:00:00.000Z"
}
```

### Teste 3: Diferentes Intenções

**Ranking de Produtos:**
```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_123",
    "channel": "telegram",
    "message": "Quais são os 5 produtos mais vendidos?"
  }'
```

**Ticket Médio:**
```bash
curl -X POST "http://localhost:8000/api/chat/message" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_123",
    "channel": "telegram",
    "message": "Qual é o ticket médio do mês?"
  }'
```

---

## Troubleshooting

### Erro: "Cannot connect to database"

**Solução:**
1. Verifique se SQL Server está rodando
2. Verifique credenciais em `.env`
3. Teste conexão com sqlcmd:
   ```bash
   sqlcmd -S localhost -U sa -P "YourPassword123!"
   ```

### Erro: "Groq API Key invalid"

**Solução:**
1. Verifique se a chave está correta em `.env`
2. Obtenha uma nova chave em https://console.groq.com/keys
3. Reinicie a API

### Erro: "Port 8000 already in use"

**Solução:**
```bash
# Mudar porta em .env
API_PORT=8001

# Ou matar processo
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/macOS
lsof -i :8000
kill -9 <PID>
```

### Erro: "Cannot find module"

**Solução:**
```bash
# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

### Erro: "TypeScript compilation failed"

**Solução:**
```bash
# Limpar build
rm -rf dist

# Recompilar
npm run build
```

---

## Próximos Passos

1. **Testar com Telegram/WhatsApp:** Configure webhooks
2. **Adicionar mais Stored Procedures:** Estenda com novas consultas
3. **Customizar Gráficos:** Ajuste cores e estilos
4. **Deploy:** Siga instruções para Render/Azure

---

## Suporte

Se tiver dúvidas:
1. Verifique os logs em `logs/`
2. Consulte a documentação
3. Verifique a seção Troubleshooting acima

**Boa sorte! 🚀**
