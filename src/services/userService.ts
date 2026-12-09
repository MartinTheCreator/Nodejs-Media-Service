import { eq, and } from 'drizzle-orm';

import db from '@/configs/postgres';
import { userSchema, tenantSchema, tenantMemberSchema } from '@/db/schema';

const userView = {
    id: userSchema.id,
    name: userSchema.name,
    username: userSchema.username,
    password: userSchema.password,
    status: tenantMemberSchema.status,
    role: tenantMemberSchema.role,
    tenantId: tenantSchema.id,
};

const findById = async ({
    id,
    tenantSku,
}: {
    id: number;
    tenantSku: string;
}): Promise<unknown> => {
    return (
        (
            await db
                .select(userView)
                .from(userSchema)
                .innerJoin(
                    tenantMemberSchema,
                    eq(tenantMemberSchema.userId, userSchema.id),
                )
                .innerJoin(
                    tenantSchema,
                    and(
                        eq(tenantSchema.id, tenantMemberSchema.tenantId),
                        eq(tenantSchema.sku, tenantSku),
                    ),
                )
                .where(eq(userSchema.id, id))
                .limit(1)
        )[0] || null
    );
};

const findByUsername = async ({
    username,
    tenantSku,
}: {
    username: string;
    tenantSku: string;
}): Promise<unknown> => {
    return (
        (
            await db
                .select(userView)
                .from(userSchema)
                .innerJoin(
                    tenantMemberSchema,
                    eq(tenantMemberSchema.userId, userSchema.id),
                )
                .innerJoin(
                    tenantSchema,
                    and(
                        eq(tenantSchema.id, tenantMemberSchema.tenantId),
                        eq(tenantSchema.sku, tenantSku),
                    ),
                )
                .where(eq(userSchema.username, username))
                .limit(1)
        )[0] || null
    );
};

export default {
    findById,
    findByUsername,
};
