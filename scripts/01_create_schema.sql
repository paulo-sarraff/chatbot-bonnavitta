-- ==================================================================================
-- SCRIPT DE CRIAÇÃO DO SCHEMA - CHATBOT BONNAVITTA
-- ==================================================================================
-- Este script cria as tabelas, views e stored procedures necessários para o chatbot

-- ==================================================================================
-- 1. CRIAR TABELAS
-- ==================================================================================

-- Tabela de Vendedores
CREATE TABLE Vendedores (
  VendedorID INT PRIMARY KEY IDENTITY(1,1),
  NomeVendedor NVARCHAR(100) NOT NULL,
  Email NVARCHAR(100),
  Telefone NVARCHAR(20),
  DataCadastro DATETIME DEFAULT GETDATE()
);

-- Tabela de Clientes
CREATE TABLE Clientes (
  ClienteID INT PRIMARY KEY IDENTITY(1,1),
  NomeCliente NVARCHAR(100) NOT NULL,
  Email NVARCHAR(100),
  Telefone NVARCHAR(20),
  Cidade NVARCHAR(100),
  DataCadastro DATETIME DEFAULT GETDATE()
);

-- Tabela de Categorias de Produtos
CREATE TABLE Categorias (
  CategoriaID INT PRIMARY KEY IDENTITY(1,1),
  NomeCategoria NVARCHAR(100) NOT NULL,
  Descricao NVARCHAR(255)
);

-- Tabela de Produtos
CREATE TABLE Produtos (
  ProdutoID INT PRIMARY KEY IDENTITY(1,1),
  NomeProduto NVARCHAR(100) NOT NULL,
  CategoriaID INT NOT NULL,
  Preco DECIMAL(10, 2) NOT NULL,
  Estoque INT DEFAULT 0,
  DataCadastro DATETIME DEFAULT GETDATE(),
  FOREIGN KEY (CategoriaID) REFERENCES Categorias(CategoriaID)
);

-- Tabela de Vendas
CREATE TABLE Vendas (
  VendaID INT PRIMARY KEY IDENTITY(1,1),
  VendedorID INT NOT NULL,
  ClienteID INT NOT NULL,
  ProdutoID INT NOT NULL,
  Quantidade INT NOT NULL,
  ValorUnitario DECIMAL(10, 2) NOT NULL,
  ValorTotal DECIMAL(10, 2) NOT NULL,
  DataVenda DATETIME DEFAULT GETDATE(),
  FOREIGN KEY (VendedorID) REFERENCES Vendedores(VendedorID),
  FOREIGN KEY (ClienteID) REFERENCES Clientes(ClienteID),
  FOREIGN KEY (ProdutoID) REFERENCES Produtos(ProdutoID)
);

-- ==================================================================================
-- 2. CRIAR VIEWS
-- ==================================================================================

-- View: Resumo de Vendas por Período
CREATE VIEW vw_VendasPorPeriodo AS
SELECT 
  CAST(DataVenda AS DATE) AS Data,
  SUM(ValorTotal) AS TotalVendas,
  COUNT(*) AS Quantidade,
  AVG(ValorTotal) AS TicketMedio
FROM Vendas
GROUP BY CAST(DataVenda AS DATE);

-- View: Ranking de Produtos
CREATE VIEW vw_RankingProdutos AS
SELECT 
  ROW_NUMBER() OVER (ORDER BY SUM(v.ValorTotal) DESC) AS Posicao,
  p.NomeProduto,
  SUM(v.ValorTotal) AS TotalVendas,
  SUM(v.Quantidade) AS Quantidade
FROM Vendas v
INNER JOIN Produtos p ON v.ProdutoID = p.ProdutoID
GROUP BY p.NomeProduto;

-- View: Desempenho de Vendedores
CREATE VIEW vw_VendasPorVendedor AS
SELECT 
  ve.NomeVendedor,
  SUM(v.ValorTotal) AS TotalVendas,
  COUNT(*) AS Quantidade,
  AVG(v.ValorTotal) AS TicketMedio
FROM Vendas v
INNER JOIN Vendedores ve ON v.VendedorID = ve.VendedorID
GROUP BY ve.NomeVendedor;

-- View: Vendas por Categoria
CREATE VIEW vw_VendasPorCategoria AS
SELECT 
  c.NomeCategoria,
  SUM(v.ValorTotal) AS TotalVendas,
  SUM(v.Quantidade) AS Quantidade,
  CAST(SUM(v.ValorTotal) * 100.0 / (SELECT SUM(ValorTotal) FROM Vendas) AS DECIMAL(5,2)) AS Percentual
FROM Vendas v
INNER JOIN Produtos p ON v.ProdutoID = p.ProdutoID
INNER JOIN Categorias c ON p.CategoriaID = c.CategoriaID
GROUP BY c.NomeCategoria;

-- View: Ticket Médio Geral
CREATE VIEW vw_TicketMedio AS
SELECT 
  AVG(ValorTotal) AS TicketMedio,
  MIN(ValorTotal) AS TicketMinimo,
  MAX(ValorTotal) AS TicketMaximo,
  COUNT(*) AS TotalVendas
FROM Vendas;

-- ==================================================================================
-- 3. CRIAR STORED PROCEDURES
-- ==================================================================================

-- SP: Vendas por Período
CREATE PROCEDURE sp_GetVendasPorPeriodo
  @DataInicio DATE,
  @DataFim DATE
AS
BEGIN
  SELECT 
    Data,
    TotalVendas,
    Quantidade,
    TicketMedio
  FROM vw_VendasPorPeriodo
  WHERE Data >= @DataInicio AND Data <= @DataFim
  ORDER BY Data ASC;
END;

-- SP: Ranking de Produtos
CREATE PROCEDURE sp_GetRankingProdutos
  @Limite INT = 5
AS
BEGIN
  SELECT TOP (@Limite)
    Posicao,
    NomeProduto,
    TotalVendas,
    Quantidade
  FROM vw_RankingProdutos
  ORDER BY Posicao ASC;
END;

-- SP: Ticket Médio
CREATE PROCEDURE sp_GetTicketMedio
  @DataInicio DATE,
  @DataFim DATE
AS
BEGIN
  SELECT 
    AVG(ValorTotal) AS TicketMedio,
    MIN(ValorTotal) AS TicketMinimo,
    MAX(ValorTotal) AS TicketMaximo,
    COUNT(*) AS TotalVendas
  FROM Vendas
  WHERE CAST(DataVenda AS DATE) >= @DataInicio 
    AND CAST(DataVenda AS DATE) <= @DataFim;
END;

-- SP: Vendas por Vendedor
CREATE PROCEDURE sp_GetVendasPorVendedor
  @DataInicio DATE,
  @DataFim DATE
AS
BEGIN
  SELECT 
    NomeVendedor,
    SUM(v.ValorTotal) AS TotalVendas,
    COUNT(*) AS Quantidade,
    AVG(v.ValorTotal) AS TicketMedio
  FROM Vendas v
  INNER JOIN Vendedores ve ON v.VendedorID = ve.VendedorID
  WHERE CAST(v.DataVenda AS DATE) >= @DataInicio 
    AND CAST(v.DataVenda AS DATE) <= @DataFim
  GROUP BY ve.NomeVendedor
  ORDER BY TotalVendas DESC;
END;

-- SP: Vendas por Categoria
CREATE PROCEDURE sp_GetVendasPorCategoria
  @DataInicio DATE,
  @DataFim DATE
AS
BEGIN
  SELECT 
    c.NomeCategoria,
    SUM(v.ValorTotal) AS TotalVendas,
    SUM(v.Quantidade) AS Quantidade,
    CAST(SUM(v.ValorTotal) * 100.0 / (SELECT SUM(ValorTotal) FROM Vendas WHERE CAST(DataVenda AS DATE) >= @DataInicio AND CAST(DataVenda AS DATE) <= @DataFim) AS DECIMAL(5,2)) AS Percentual
  FROM Vendas v
  INNER JOIN Produtos p ON v.ProdutoID = p.ProdutoID
  INNER JOIN Categorias c ON p.CategoriaID = c.CategoriaID
  WHERE CAST(v.DataVenda AS DATE) >= @DataInicio 
    AND CAST(v.DataVenda AS DATE) <= @DataFim
  GROUP BY c.NomeCategoria
  ORDER BY TotalVendas DESC;
END;

-- ==================================================================================
-- FIM DO SCRIPT
-- ==================================================================================
