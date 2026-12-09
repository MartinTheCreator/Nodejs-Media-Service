import { eq, sql } from 'drizzle-orm';
import db from '@/configs/postgres';

import { tenantSchema } from '@/db/schema';

const getBySku = async (sku: string): Promise<unknown> => {
    return (
        (
            await db
                .select()
                .from(tenantSchema)
                .where(eq(tenantSchema.sku, sku))
        )[0] || null
    );
};

const existsBySku = async (sku: string): Promise<unknown> => {
    return !!(
        await db
            .select({
                count: sql<number>`count(*)::int`,
            })
            .from(tenantSchema)
            .where(eq(tenantSchema.sku, sku))
            .limit(1)
    )[0]?.count;
};

export default {
    getBySku,
    existsBySku,
};
