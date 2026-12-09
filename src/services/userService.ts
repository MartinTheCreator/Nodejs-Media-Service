import { eq, and } from 'drizzle-orm';

import { db, type Role } from '@/configs';

import {
    userSchema,
    tenantSchema,
    tenantMemberSchema,
    memberStatusList,
} from '@/db/schema';
import { permissionService } from '@/services';
import { PasswordUtil } from '@/utils';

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

const createUser = ({
    name,
    username,
    password,
    tenantSku,
}: {
    name: string;
    username: string;
    password: string;
    tenantSku: string;
}): Promise<unknown> => {
    return db.transaction(async (tx) => {
        const [tenant] = await tx
            .select({ id: tenantSchema.id })
            .from(tenantSchema)
            .where(eq(tenantSchema.sku, tenantSku))
            .limit(1);

        if (!tenant) {
            throw new Error('Tenant doesnt exist');
        }

        const hashedPassword = await PasswordUtil.hashPassword(password);

        const [user] = await tx
            .insert(userSchema)
            .values({
                name,
                username,
                password: hashedPassword,
            })
            .returning();

        if (!user) {
            throw new Error('User creation error');
        }

        const [pivot] = await tx
            .insert(tenantMemberSchema)
            .values({
                userId: user?.id,
                tenantId: tenant?.id,
            })
            .returning();

        if (!pivot) {
            throw new Error('User creation error');
        }

        return {
            id: user.id,
            name: user.name,
            username: user.username,
            password: user.password,
            status: pivot.status,
            role: pivot.role,
            tenantId: tenant.id,
        };
    });
};

const updateUser = async ({
    id,
    name,
    password,
    status,
    role,
}: {
    id: number;
    name?: string;
    password?: string;
    status?: string;
    role?: string;
}): Promise<unknown> => {
    const updateData: {
        name?: string;
        password?: string;
        status?: string;
        role?: string;
    } = {};

    if (name) {
        updateData.name = name;
    }
    if (password) {
        updateData.password = password;
    }
    if (status && (memberStatusList as readonly string[]).includes(status)) {
        updateData.status = status;
    }

    if (role && permissionService.hasPermission(role as Role, 'users:update')) {
        updateData.role = role;
    }

    return db
        .update(userSchema)
        .set(updateData)
        .where(eq(userSchema.id, id))
        .returning();
};

const all = async (tenantSku: string): Promise<unknown> => {
    return (
        (await db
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
            )) || null
    );
};

export default {
    all,
    findById,
    findByUsername,
    createUser,
    updateUser,
};
