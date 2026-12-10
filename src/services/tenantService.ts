import { eq, sql } from 'drizzle-orm';
import { db } from '@/configs';
import { tenantSchema } from '@/db/schema';
import { type ITenant } from '@/types/tenant';
import Errors from '@/utils/errors';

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

const createTenant = async ({ name }: { name: string }): Promise<ITenant> => {
    const slug = name
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');

    if (await existsBySku(slug)) {
        throw new Errors.DuplicateError('Tenant with this name already exists');
    }

    const [tenant] = await db
        .insert(tenantSchema)
        .values({
            name,
            sku: slug,
        })
        .returning();

    if (!tenant) {
        throw new Errors.AppError('Tenant creation failed', 500);
    }

    return tenant;
};

const updateTenant = async (
    id: number,
    updates: Partial<ITenant>,
): Promise<ITenant | null> => {
    const { name, sku, ...rest } = updates;

    const allowedUpdates: Partial<ITenant> = {};
    if (name) allowedUpdates.name = name;
    if (sku) allowedUpdates.sku = sku;

    if (Object.keys(allowedUpdates).length === 0) {
        throw new Errors.ValidationError('No valid fields to update');
    }

    const [tenant] = await db
        .update(tenantSchema)
        .set(allowedUpdates)
        .where(eq(tenantSchema.id, id))
        .returning();

    return tenant || null;
};

const deleteTenant = async (id: number): Promise<boolean> => {
    const result = await db
        .delete(tenantSchema)
        .where(eq(tenantSchema.id, id))
        .returning({ id: tenantSchema.id });

    return result.length > 0;
};

const listTenants = async (): Promise<ITenant[]> => {
    return db.select().from(tenantSchema);
};

export default {
    getBySku,
    existsBySku,
    createTenant,
    updateTenant,
    deleteTenant,
    listTenants,
};
