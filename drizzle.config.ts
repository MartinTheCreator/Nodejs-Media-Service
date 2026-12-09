// @ts-nocheck
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
    dialect: 'postgresql',
    schema: './src/db/schema.ts',
    out: './src/migrations/db',
    dbCredentials: {
        user: process.env.PG_USER || 'root',
        host: process.env.PG_HOST || 'localhost',
        database: process.env.PG_DB || 'mydb',
        password: process.env.PG_PASSWORD || 'root',
        port: Number(process.env.PG_PORT) || 5432,
        ssl: process.env.PG_SSL === 'true' ? true : false,
    },
});
