IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'CatalogoDB')
BEGIN
  CREATE DATABASE CatalogoDB;
END
GO

USE CatalogoDB;
GO

IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Categorias' AND xtype='U')
BEGIN
  CREATE TABLE Categorias (
    IdCategoria       INT            IDENTITY(1,1)  NOT NULL,
    Nombre            NVARCHAR(100)                 NOT NULL,
    Descripcion       NVARCHAR(255)                 NULL,
    Activo            BIT                           NOT NULL  DEFAULT 1,
    FechaCreacion     DATETIME2                     NOT NULL  DEFAULT GETDATE(),
    FechaModificacion DATETIME2                     NULL,

    CONSTRAINT PK_Categorias PRIMARY KEY (IdCategoria),
    CONSTRAINT UQ_Categorias_Nombre UNIQUE (Nombre)
  );
END
GO

IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Productos' AND xtype='U')
BEGIN
  CREATE TABLE Productos (
    IdProducto        INT            IDENTITY(1,1)  NOT NULL,
    IdCategoria       INT                           NOT NULL,
    Nombre            NVARCHAR(150)                 NOT NULL,
    Descripcion       NVARCHAR(500)                 NULL,
    Sku               NVARCHAR(50)                  NULL,
    Precio            DECIMAL(10,2)                 NOT NULL,
    Stock             INT                           NOT NULL  DEFAULT 0,
    Activo            BIT                           NOT NULL  DEFAULT 1,
    FechaCreacion     DATETIME2                     NOT NULL  DEFAULT GETDATE(),
    FechaModificacion DATETIME2                     NULL,

    CONSTRAINT PK_Productos           PRIMARY KEY (IdProducto),
    CONSTRAINT FK_Productos_Categoria FOREIGN KEY (IdCategoria)
      REFERENCES Categorias(IdCategoria),
    CONSTRAINT UQ_Productos_Sku       UNIQUE (Sku),
    CONSTRAINT CK_Productos_Precio    CHECK (Precio > 0),
    CONSTRAINT CK_Productos_Stock     CHECK (Stock >= 0)
  );
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Productos_Nombre')
  CREATE INDEX IX_Productos_Nombre ON Productos(Nombre);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Productos_IdCategoria')
  CREATE INDEX IX_Productos_IdCategoria ON Productos(IdCategoria);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Productos_Precio')
  CREATE INDEX IX_Productos_Precio ON Productos(Precio);
GO

IF NOT EXISTS (SELECT TOP 1 1 FROM Categorias)
BEGIN
  INSERT INTO Categorias (Nombre, Descripcion) VALUES
    (N'Electrónica',  N'Dispositivos y accesorios electrónicos'),
    (N'Ropa',         N'Prendas de vestir'),
    (N'Hogar',        N'Artículos para el hogar'),
    (N'Deportes',     N'Equipamiento deportivo'),
    (N'Alimentos',    N'Productos alimenticios');
END
GO

IF NOT EXISTS (SELECT TOP 1 1 FROM Productos)
BEGIN
  INSERT INTO Productos (IdCategoria, Nombre, Sku, Precio, Stock) VALUES
    (1, N'Teclado Mecánico',      'TECH-001', 150.00, 30),
    (1, N'Monitor 24 pulgadas',   'TECH-002', 320.00, 15),
    (1, N'Mouse Inalámbrico',     'TECH-003',  45.00, 50),
    (2, N'Camiseta de algodón',   'ROPA-001',  25.00, 100),
    (2, N'Jeans slim fit',        'ROPA-002',  60.00, 75),
    (3, N'Lámpara de escritorio', 'HOG-001',   35.00, 40),
    (4, N'Balón de fútbol',       'DEP-001',   28.00, 60),
    (5, N'Café molido 500g',      'ALI-001',   12.00, 200);
END
GO