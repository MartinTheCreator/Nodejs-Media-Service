/**
 * This should only act as a TEST DATA MIGRATION
 */

import { z } from 'zod';
import { inArray } from 'drizzle-orm';

import '@/configs';
import db from '@/configs/postgres';
import {
    userSchema,
    tenantSchema,
    tenantMemberSchema,
    memberRoleEnum,
    memberStatusEnum,
} from '@/db/schema';

import { type ICompany } from '@/types/company';
import { type IUser } from '@/types/user';

import { PasswordUtil } from '@/utils';

const companies: ICompany[] = [
    {
        name: 'Company A',
    },
    {
        name: 'Company B',
    },
    {
        name: 'Company C',
    },
];

const users: IUser[] = [
    {
        name: 'John Doe',
        username: 'jhnd',
        password: 'Password-1',
        role: 'admin',
    },
    {
        name: 'Ana Karenina',
        username: 'akarenina',
        password: 'Password-1',
        role: 'editor',
    },
    {
        name: 'Tmp User',
        username: 'tmpuser',
        password: 'Password-1',
        role: 'viewer',
    },
    {
        name: 'Viewer User',
        username: 'vwuser',
        password: 'Password-1',
        role: 'viewer',
    },
];

const userCompanyCombinations: Record<string, string[]> = {
    jhnd: ['Company A', 'Company C'],
    akarenina: ['Company A', 'Company C'],
    tmpuser: ['Company B', 'Company C'],
    vwuser: ['Company A', 'Company B'],
};

const createCompanies = (): Promise<unknown> => {
    logger.info('Creating companies/tenants');

    const slugSchema = z.string().slugify();
    const updateData: (typeof tenantSchema.$inferInsert)[] = companies.map(
        (item) => ({
            name: item.name,
            sku: slugSchema.parse(item.name),
        }),
    );

    return db
        .insert(tenantSchema)
        .values(updateData)
        .onConflictDoNothing()
        .returning();
};

const createUsers = async (): Promise<unknown> => {
    logger.info('Creating users');

    const updateData: (typeof userSchema.$inferInsert)[] = [];

    for (const user of users) {
        const hashedPassword = await PasswordUtil.hashPassword(user.password);
        updateData.push({
            name: user.name,
            username: user.username,
            password: hashedPassword,
        });
    }

    return db
        .insert(userSchema)
        .values(updateData)
        .onConflictDoNothing()
        .returning();
};

const createMembers = async () => {
    logger.info('Creating company/tenant members');

    const usernames: string[] = Object.keys(userCompanyCombinations);
    const [usersRows, companyRows] = await Promise.all([
        db
            .select()
            .from(userSchema)
            .where(inArray(userSchema.username, usernames)),
        db
            .select()
            .from(tenantSchema)
            .where(
                inArray(tenantSchema.name, [
                    ...new Set(Object.values(userCompanyCombinations).flat()),
                ]),
            ),
    ]);

    const tenantsMap = companyRows.reduce((acc: Map<string, number>, curr) => {
        acc.set(curr.name, curr.id);
        return acc;
    }, new Map<string, number>());

    const usersMap = usersRows.reduce((acc: Map<string, number>, curr) => {
        acc.set(curr.username, curr.id);
        return acc;
    }, new Map<string, number>());

    const updateData: (typeof tenantMemberSchema.$inferInsert)[] = [];

    for (const username of usernames) {
        const userCompanies = userCompanyCombinations[username];
        if (!userCompanies?.length) {
            continue;
        }

        for (const company of userCompanies) {
            if (!usersMap.get(username) || !tenantsMap.get(company)) {
                continue;
            }

            type RoleType = 'admin' | 'editor' | 'viewer';

            updateData.push({
                userId: Number(usersMap.get(username)),
                tenantId: Number(tenantsMap.get(company)),
                role:
                    (users.find((item) => item.username === username)
                        ?.role as RoleType) || memberRoleEnum.enumValues[2],
                status: memberStatusEnum.enumValues[0],
            });
        }
    }

    return db
        .insert(tenantMemberSchema)
        .values(updateData)
        .onConflictDoNothing()
        .returning();
};

const migrateData = () => {
    if (process.env.DEV !== 'true') {
        throw new Error(
            "This is a test data migration, it shouldn't be run in production.",
        );
    }

    logger.info('Data migration starts in 1 second.');

    setTimeout(async () => {
        try {
            const results = await Promise.all([
                createUsers(),
                createCompanies(),
            ]);

            await createMembers();

            logger.info('Data migration completed.');
        } catch (e) {
            logger.error(e);
        }
    }, 1000);
};

migrateData();
