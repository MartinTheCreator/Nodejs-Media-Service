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
    tenantSku,
}: {
    id: number;
    name?: string;
    password?: string;
    status?: (typeof memberStatusList)[number];
    role?: Role;
    tenantSku: string;
}): Promise<unknown> => {
    const existingUser = (await findById({ id, tenantSku })) as {
        id: number;
        tenantId: number;
        role: Role;
        status: (typeof memberStatusList)[number];
    } | null;

    if (!existingUser) {
        throw new Error('User not found in this tenant');
    }

    const userUpdateData: {
        name?: string;
        password?: string;
    } = {};
    const memberUpdateData: {
        status?: (typeof memberStatusList)[number];
        role?: Role;
    } = {};

    if (name) {
        userUpdateData.name = name;
    }
    if (password) {
        userUpdateData.password = await PasswordUtil.hashPassword(password);
    }
    if (status && (memberStatusList as readonly string[]).includes(status)) {
        memberUpdateData.status = status;
    }
    if (role && permissionService.hasPermission(role, 'users:update')) {
        memberUpdateData.role = role;
    }

    return db.transaction(async (tx) => {
        let updatedUser = existingUser;

        if (Object.keys(userUpdateData).length > 0) {
            const [user] = await tx
                .update(userSchema)
                .set(userUpdateData)
                .where(eq(userSchema.id, id))
                .returning();
            if (user) {
                updatedUser = { ...updatedUser, ...user };
            }
        }

        if (Object.keys(memberUpdateData).length > 0) {
            const [member] = await tx
                .update(tenantMemberSchema)
                .set(memberUpdateData)
                .where(
                    and(
                        eq(tenantMemberSchema.userId, id),
                        eq(tenantMemberSchema.tenantId, existingUser.tenantId),
                    ),
                )
                .returning();
            if (member) {
                updatedUser = { ...updatedUser, ...member };
            }
        }

        return updatedUser;
    });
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
