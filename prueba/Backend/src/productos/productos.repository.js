const { getPool, sql } = require('../config/db');

const SELECT_CAMPOS = `
  p.IdProducto        AS idProducto,
  p.IdCategoria       AS idCategoria,
  p.Nombre            AS nombre,
  p.Descripcion       AS descripcion,
  p.Sku               AS sku,
  p.Precio            AS precio,
  p.Stock             AS stock,
  p.Activo            AS activo,
  p.FechaCreacion     AS fechaCreacion,
  p.FechaModificacion AS fechaModificacion,
  CASE WHEN c.Activo = 1 THEN c.Nombre ELSE NULL END AS categoria
`;


async function findAll({ page, pageSize, search, idCategoria, precioMin, precioMax, activo, sortBy, sortDir }) {
  const pool = await getPool();
  const offset = (page - 1) * pageSize;

  const columnasPermitidas = {
    nombre:        'p.Nombre',
    precio:        'p.Precio',
    fechacreacion: 'p.FechaCreacion',
  };
  const columnaOrden = columnasPermitidas[sortBy?.toLowerCase()] || 'p.Nombre';
  const direccion = sortDir?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  let where = 'WHERE 1=1';
  const params = [];

  if (search) {
    where += ' AND p.Nombre LIKE @search';
    params.push({ name: 'search', type: sql.NVarChar, value: `%${search}%` });
  }
  if (idCategoria) {
    where += ' AND p.IdCategoria = @idCategoria';
    params.push({ name: 'idCategoria', type: sql.Int, value: idCategoria });
  }
  if (precioMin !== undefined) {
    where += ' AND p.Precio >= @precioMin';
    params.push({ name: 'precioMin', type: sql.Decimal, value: precioMin });
  }
  if (precioMax !== undefined) {
    where += ' AND p.Precio <= @precioMax';
    params.push({ name: 'precioMax', type: sql.Decimal, value: precioMax });
  }
  if (activo !== undefined) {
    where += ' AND p.Activo = @activo';
    params.push({ name: 'activo', type: sql.Bit, value: activo });
  }

  function buildRequest(extraParams = []) {
    const req = pool.request();
    [...params, ...extraParams].forEach(p => req.input(p.name, p.type, p.value));
    return req;
  }

  const queryItems = `
    SELECT ${SELECT_CAMPOS}
    FROM Productos p
    LEFT JOIN Categorias c ON p.IdCategoria = c.IdCategoria
    ${where}
    ORDER BY ${columnaOrden} ${direccion}
    OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
  `;

  const queryTotal = `
    SELECT COUNT(*) AS total
    FROM Productos p
    ${where}
  `;

  const itemsResult = await buildRequest([
    { name: 'offset',   type: sql.Int, value: offset },
    { name: 'pageSize', type: sql.Int, value: pageSize },
  ]).query(queryItems);

  const totalResult = await buildRequest().query(queryTotal);

  return {
    items: itemsResult.recordset,
    total: totalResult.recordset[0].total,
  };
}

async function findById(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, id)
    .query(`
      SELECT ${SELECT_CAMPOS}
      FROM Productos p
      INNER JOIN Categorias c ON p.IdCategoria = c.IdCategoria
      WHERE p.IdProducto = @id
    `);
  return result.recordset[0] || null;
}

async function create(data) {
  const pool = await getPool();
  const result = await pool.request()
    .input('idCategoria',  sql.Int,      data.idCategoria)
    .input('nombre',       sql.NVarChar, data.nombre)
    .input('descripcion',  sql.NVarChar, data.descripcion || null)
    .input('sku',          sql.NVarChar, data.sku || null)
    .input('precio',       sql.Decimal,  data.precio)
    .input('stock',        sql.Int,      data.stock || 0)
    .input('activo',       sql.Bit,      1)
    .query(`
      INSERT INTO Productos (IdCategoria, Nombre, Descripcion, Sku, Precio, Stock, Activo)
      OUTPUT
        INSERTED.IdProducto        AS idProducto,
        INSERTED.IdCategoria       AS idCategoria,
        INSERTED.Nombre            AS nombre,
        INSERTED.Descripcion       AS descripcion,
        INSERTED.Sku               AS sku,
        INSERTED.Precio            AS precio,
        INSERTED.Stock             AS stock,
        INSERTED.Activo            AS activo,
        INSERTED.FechaCreacion     AS fechaCreacion,
        INSERTED.FechaModificacion AS fechaModificacion
      VALUES (@idCategoria, @nombre, @descripcion, @sku, @precio, @stock, @activo)
    `);
  return result.recordset[0];
}

async function update(id, data) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id',           sql.Int,      id)
    .input('idCategoria',  sql.Int,      data.idCategoria)
    .input('nombre',       sql.NVarChar, data.nombre)
    .input('descripcion',  sql.NVarChar, data.descripcion || null)
    .input('sku',          sql.NVarChar, data.sku || null)
    .input('precio',       sql.Decimal,  data.precio)
    .input('stock',        sql.Int,      data.stock)
    .input('activo',       sql.Bit,      data.activo)
    .query(`
      UPDATE Productos
      SET IdCategoria       = @idCategoria,
          Nombre            = @nombre,
          Descripcion       = @descripcion,
          Sku               = @sku,
          Precio            = @precio,
          Stock             = @stock,
          Activo            = @activo,
          FechaModificacion = GETDATE()
      OUTPUT
        INSERTED.IdProducto        AS idProducto,
        INSERTED.IdCategoria       AS idCategoria,
        INSERTED.Nombre            AS nombre,
        INSERTED.Descripcion       AS descripcion,
        INSERTED.Sku               AS sku,
        INSERTED.Precio            AS precio,
        INSERTED.Stock             AS stock,
        INSERTED.Activo            AS activo,
        INSERTED.FechaCreacion     AS fechaCreacion,
        INSERTED.FechaModificacion AS fechaModificacion
      WHERE IdProducto = @id
    `);
  return result.recordset[0] || null;
}

async function remove(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, id)
    .query(`
      UPDATE Productos
      SET Activo            = 0,
          FechaModificacion = GETDATE()
      OUTPUT
        INSERTED.IdProducto        AS idProducto,
        INSERTED.IdCategoria       AS idCategoria,
        INSERTED.Nombre            AS nombre,
        INSERTED.Descripcion       AS descripcion,
        INSERTED.Sku               AS sku,
        INSERTED.Precio            AS precio,
        INSERTED.Stock             AS stock,
        INSERTED.Activo            AS activo,
        INSERTED.FechaCreacion     AS fechaCreacion,
        INSERTED.FechaModificacion AS fechaModificacion
      WHERE IdProducto = @id
    `);
  return result.recordset[0] || null;
}

module.exports = { findAll, findById, create, update, remove };