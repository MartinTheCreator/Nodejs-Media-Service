import { eq, sql } from 'drizzle-orm';
import { db } from '@/configs';
import { tenantSchema } from '@/db/schema';
import { type ITenant } from '@/types/tenant';

const getBySku = async (sku: string): Promise<ITenant | null> => {
    const result = await db
        .select()
        .from(tenantSchema)
        .where(eq(tenantSchema.sku, sku))
        .limit(1);

    return result[0] || null;
};

const existsBySku = async (sku: string): Promise<boolean> => {
    const result = await db
        .select({
            count: sql<number>`count(*)::int`,
        })
        .from(tenantSchema)
        .where(eq(tenantSchema.sku, sku))
        .limit(1);

    return (result[0]?.count ?? 0) > 0;
};

export default {
    getBySku,
    existsBySku,
};
