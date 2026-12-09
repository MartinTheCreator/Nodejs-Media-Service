import { Pool } from 'pg';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as appSchemas from '@/db/schema';
import retryCommand from '@/utils/retryCommand';

const pool = new Pool({
    user: process.env.PG_USER || 'root',
    host: process.env.PG_HOST || 'localhost',
    database: process.env.PG_DB || 'mydb',
    password: process.env.PG_PASSWORD || 'root',
    port: Number(process.env.PG_PORT) || 5432,
    max: 10,
});

pool.on('error', (err) => {
    logger.error(err, "Couldn't connect to Postgres");
});

retryCommand(async () => {
    const client = await pool.connect();
    client.release();
    logger.debug('PostgreSQL pool connected');
}).catch((err) => {
    logger.error(err, 'Failed to connect to PostgreSQL after retries');
});

process.on('SIGTERM', async () => {
    logger.debug('SIGTERM received. Closing database connection...');
    await pool?.end();
});

process.on('SIGINT', async () => {
    logger.debug('SIGINT received. Closing database connection...');
    await pool?.end();
});

const db: NodePgDatabase<typeof appSchemas> = drizzle(pool, {
    schema: appSchemas,
});

export default db;
