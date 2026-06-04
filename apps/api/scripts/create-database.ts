/**
 * Cria o banco alvim_manutencao no PostgreSQL da VPS (se ainda não existir).
 * Conecta no banco padrão "postgres".
 */
import { Client } from 'pg';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const dbName = process.env.DB_NAME || 'alvim_manutencao';

async function main() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: 'postgres',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  });

  await client.connect();

  const exists = await client.query(
    `SELECT 1 FROM pg_database WHERE datname = $1`,
    [dbName],
  );

  if (exists.rowCount === 0) {
    await client.query(`CREATE DATABASE "${dbName}"`);
    console.log(`Banco "${dbName}" criado com sucesso.`);
  } else {
    console.log(`Banco "${dbName}" já existe.`);
  }

  await client.end();
}

main().catch((err) => {
  console.error('Erro ao criar banco:', err.message);
  process.exit(1);
});
