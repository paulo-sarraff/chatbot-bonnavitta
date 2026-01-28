-- ==================================================================================
-- SCRIPT DE SEED DE DADOS - CHATBOT BONNAVITTA
-- ==================================================================================
-- Este script popula o banco com dados de exemplo para testes

-- ==================================================================================
-- 1. INSERIR VENDEDORES
-- ==================================================================================

INSERT INTO Vendedores (NomeVendedor, Email, Telefone) VALUES
('João Silva', 'joao.silva@bonnavitta.com', '11-98765-4321'),
('Maria Santos', 'maria.santos@bonnavitta.com', '11-98765-4322'),
('Pedro Oliveira', 'pedro.oliveira@bonnavitta.com', '11-98765-4323');

-- ==================================================================================
-- 2. INSERIR CLIENTES
-- ==================================================================================

INSERT INTO Clientes (NomeCliente, Email, Telefone, Cidade) VALUES
('Empresa A Ltda', 'contato@empresaa.com', '11-3333-4444', 'São Paulo'),
('Empresa B Ltda', 'contato@empresab.com', '11-3333-5555', 'Rio de Janeiro'),
('Empresa C Ltda', 'contato@empresac.com', '11-3333-6666', 'Belo Horizonte'),
('Empresa D Ltda', 'contato@empresad.com', '11-3333-7777', 'Curitiba'),
('Empresa E Ltda', 'contato@empresae.com', '11-3333-8888', 'Salvador');

-- ==================================================================================
-- 3. INSERIR CATEGORIAS
-- ==================================================================================

INSERT INTO Categorias (NomeCategoria, Descricao) VALUES
('Eletrônicos', 'Produtos eletrônicos em geral'),
('Vestuário', 'Roupas e acessórios'),
('Alimentos', 'Produtos alimentícios'),
('Serviços', 'Serviços diversos'),
('Móveis', 'Móveis e decoração');

-- ==================================================================================
-- 4. INSERIR PRODUTOS
-- ==================================================================================

INSERT INTO Produtos (NomeProduto, CategoriaID, Preco, Estoque) VALUES
('Notebook Premium', 1, 3500.00, 15),
('Mouse Wireless', 1, 150.00, 50),
('Teclado Mecânico', 1, 450.00, 30),
('Camiseta Básica', 2, 50.00, 100),
('Calça Jeans', 2, 120.00, 80),
('Jaqueta Premium', 2, 350.00, 20),
('Café Premium 500g', 3, 45.00, 200),
('Chocolate Belga', 3, 35.00, 150),
('Consultoria Estratégica', 4, 5000.00, 10),
('Suporte Técnico 1 Ano', 4, 2000.00, 25),
('Mesa Escritório', 5, 800.00, 12),
('Cadeira Executiva', 5, 1200.00, 8);

-- ==================================================================================
-- 5. INSERIR VENDAS (JANEIRO 2025)
-- ==================================================================================

INSERT INTO Vendas (VendedorID, ClienteID, ProdutoID, Quantidade, ValorUnitario, ValorTotal, DataVenda) VALUES
-- 01/01/2025
(1, 1, 1, 1, 3500.00, 3500.00, '2025-01-01 10:30:00'),
(2, 2, 2, 2, 150.00, 300.00, '2025-01-01 14:15:00'),
(3, 3, 3, 1, 450.00, 450.00, '2025-01-01 16:45:00'),

-- 05/01/2025
(1, 4, 4, 5, 50.00, 250.00, '2025-01-05 09:00:00'),
(2, 5, 5, 2, 120.00, 240.00, '2025-01-05 11:30:00'),
(3, 1, 6, 1, 350.00, 350.00, '2025-01-05 15:00:00'),

-- 10/01/2025
(1, 2, 7, 10, 45.00, 450.00, '2025-01-10 08:30:00'),
(2, 3, 8, 5, 35.00, 175.00, '2025-01-10 13:45:00'),
(3, 4, 9, 1, 5000.00, 5000.00, '2025-01-10 17:00:00'),

-- 15/01/2025
(1, 5, 10, 2, 2000.00, 4000.00, '2025-01-15 10:00:00'),
(2, 1, 11, 1, 800.00, 800.00, '2025-01-15 14:30:00'),
(3, 2, 12, 1, 1200.00, 1200.00, '2025-01-15 16:15:00'),

-- 20/01/2025
(1, 3, 1, 1, 3500.00, 3500.00, '2025-01-20 09:30:00'),
(2, 4, 2, 3, 150.00, 450.00, '2025-01-20 12:00:00'),
(3, 5, 3, 2, 450.00, 900.00, '2025-01-20 15:45:00'),

-- 25/01/2025
(1, 1, 4, 10, 50.00, 500.00, '2025-01-25 10:15:00'),
(2, 2, 5, 3, 120.00, 360.00, '2025-01-25 13:30:00'),
(3, 3, 6, 2, 350.00, 700.00, '2025-01-25 16:00:00'),

-- 28/01/2025
(1, 4, 7, 20, 45.00, 900.00, '2025-01-28 08:45:00'),
(2, 5, 8, 10, 35.00, 350.00, '2025-01-28 14:00:00'),
(3, 1, 9, 1, 5000.00, 5000.00, '2025-01-28 17:30:00');

-- ==================================================================================
-- VERIFICAR DADOS
-- ==================================================================================

-- Verificar total de vendas
SELECT 'Total de Vendas' AS Metrica, COUNT(*) AS Valor FROM Vendas;
SELECT 'Total de Vendedores' AS Metrica, COUNT(*) AS Valor FROM Vendedores;
SELECT 'Total de Clientes' AS Metrica, COUNT(*) AS Valor FROM Clientes;
SELECT 'Total de Produtos' AS Metrica, COUNT(*) AS Valor FROM Produtos;
SELECT 'Total de Categorias' AS Metrica, COUNT(*) AS Valor FROM Categorias;

-- Verificar vendas por período
SELECT * FROM vw_VendasPorPeriodo ORDER BY Data;

-- Verificar ranking de produtos
SELECT * FROM vw_RankingProdutos;

-- Verificar vendas por vendedor
SELECT * FROM vw_VendasPorVendedor;

-- Verificar vendas por categoria
SELECT * FROM vw_VendasPorCategoria;

-- Verificar ticket médio
SELECT * FROM vw_TicketMedio;

-- ==================================================================================
-- FIM DO SCRIPT
-- ==================================================================================
