require('dotenv').config();
const mysql = require('mysql2/promise');

function parseDbUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/([^?]+)/);
  if (!match) return null;
  const [, user, password, host, port, database] = match;
  return {
    host,
    port: parseInt(port, 10),
    user,
    password,
    database: database || 'defaultdb',
    ssl: true,
  };
}

let pool;

function allowInsecureSSL() {
  const v = (process.env.DB_SSL_INSECURE || '').toLowerCase();
  return v === 'true' || v === '1' || v === 'yes';
}

async function getPool() {
  if (pool) return pool;
  const fromUrl = parseDbUrl(process.env.DBurl);
  const sslOptions = allowInsecureSSL()
    ? { rejectUnauthorized: false }
    : { rejectUnauthorized: true };
  const config = fromUrl
    ? {
        host: fromUrl.host,
        port: fromUrl.port,
        user: fromUrl.user,
        password: fromUrl.password,
        database: fromUrl.database,
        ssl: sslOptions,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      }
    : {
        host: process.env.DB_HOST || 'mysql-34761efc-sinchanasgowda83-db66.l.aivencloud.com',
        port: parseInt(process.env.DB_PORT || '15324', 10),
        user: process.env.DBusername || 'avnadmin',
        password: process.env.DBpassword,
        database: process.env.DB_NAME || 'defaultdb',
        ssl: sslOptions,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      };
  pool = mysql.createPool(config);
  return pool;
}

async function query(sql, params = []) {
  const p = await getPool();
  const [rows] = await p.execute(sql, params);
  return rows;
}

async function getConnection() {
  const p = await getPool();
  return p.getConnection();
}

module.exports = { getPool, query, getConnection };
