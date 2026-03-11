const { getPool, sql } = require('../config/db');

// Columnas con alias camelCase para que coincidan con el frontend
const SELECT_CAMPOS = `
  IdCategoria       AS idCategoria,
  Nombre            AS nombre,
  Descripcion       AS descripcion,
  Activo            AS activo,
  FechaCreacion     AS fechaCreacion,
  FechaModificacion AS fechaModificacion
`;

async function findAll() {
  const pool = await getPool();
  const result = await pool.request()
    .query(`SELECT ${SELECT_CAMPOS} FROM Categorias WHERE Activo = 1 ORDER BY Nombre`);
  return result.recordset;
}

async function findById(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, id)
    .query(`SELECT ${SELECT_CAMPOS} FROM Categorias WHERE IdCategoria = @id`);
  return result.recordset[0] || null;
}

async function findByNombre(nombre) {
  const pool = await getPool();
  const result = await pool.request()
    .input('nombre', sql.NVarChar, nombre)
    .query(`SELECT ${SELECT_CAMPOS} FROM Categorias WHERE Nombre = @nombre`);
  return result.recordset[0] || null;
}

async function create(data) {
  const pool = await getPool();
  const result = await pool.request()
    .input('nombre',      sql.NVarChar, data.nombre)
    .input('descripcion', sql.NVarChar, data.descripcion || null)
    .input('activo',      sql.Bit,      1)
    .query(`
      INSERT INTO Categorias (Nombre, Descripcion, Activo)
      OUTPUT
        INSERTED.IdCategoria       AS idCategoria,
        INSERTED.Nombre            AS nombre,
        INSERTED.Descripcion       AS descripcion,
        INSERTED.Activo            AS activo,
        INSERTED.FechaCreacion     AS fechaCreacion,
        INSERTED.FechaModificacion AS fechaModificacion
      VALUES (@nombre, @descripcion, @activo)
    `);
  return result.recordset[0];
}

async function update(id, data) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id',          sql.Int,      id)
    .input('nombre',      sql.NVarChar, data.nombre)
    .input('descripcion', sql.NVarChar, data.descripcion || null)
    .input('activo',      sql.Bit,      data.activo)
    .query(`
      UPDATE Categorias
      SET Nombre            = @nombre,
          Descripcion       = @descripcion,
          Activo            = @activo,
          FechaModificacion = GETDATE()
      OUTPUT
        INSERTED.IdCategoria       AS idCategoria,
        INSERTED.Nombre            AS nombre,
        INSERTED.Descripcion       AS descripcion,
        INSERTED.Activo            AS activo,
        INSERTED.FechaCreacion     AS fechaCreacion,
        INSERTED.FechaModificacion AS fechaModificacion
      WHERE IdCategoria = @id
    `);
  return result.recordset[0] || null;
}

async function remove(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, id)
    .query(`
      UPDATE Categorias
      SET Activo            = 0,
          FechaModificacion = GETDATE()
      OUTPUT
        INSERTED.IdCategoria       AS idCategoria,
        INSERTED.Nombre            AS nombre,
        INSERTED.Descripcion       AS descripcion,
        INSERTED.Activo            AS activo,
        INSERTED.FechaCreacion     AS fechaCreacion,
        INSERTED.FechaModificacion AS fechaModificacion
      WHERE IdCategoria = @id
    `);
  return result.recordset[0] || null;
}

module.exports = { findAll, findById, findByNombre, create, update, remove };