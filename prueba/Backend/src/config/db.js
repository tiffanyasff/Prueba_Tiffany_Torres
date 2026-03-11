const sql = require('mssql');
require('dotenv').config({ override: false });

const config = {
  server:   process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port:     parseInt(process.env.DB_PORT),
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
    ...(process.env.DB_INSTANCE && { instanceName: process.env.DB_INSTANCE }),
  },
};

let pool = null;

async function getPool() {
  if (pool) return pool;
  pool = await sql.connect(config);
  console.log('Conexión a SQL Server establecida');
  return pool;
}

module.exports = { getPool, sql };