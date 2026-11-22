import mongoose from 'mongoose';

import '@/configs';
import { User, Tenant, TenantMember } from '@/models';

import { type ICompany } from '@/types/company';
import { type IUser } from '@/types/user';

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
        role: 'ADMIN',
    },
    {
        name: 'Ana Karenina',
        username: 'akarenina',
        password: 'Password-1',
        role: 'MANAGER',
    },
    {
        name: 'Tmp User',
        username: 'tmpuser',
        password: 'Password-1',
        role: 'USER',
    },
];

const userCompanyCombinations = [
    { 0: 0 },
    { 0: 2 },
    { 1: 2 },
    { 1: 0 },
    { 2: 2 },
    { 2: 1 },
];

const updateOrCreateCompanies = () => {
    const operations = companies.map((item) => ({
        updateOne: {
            filter: { name: item.name },
            update: {
                $set: {
                    name: item.name,
                },
            },
            upsert: true,
        },
    }));

    return Tenant.bulkWrite(operations, { ordered: false });
};

const updateOrCreateUsers = () => {
    const operations = users.map((item) => ({
        updateOne: {
            filter: { username: item.username },
            update: {
                $set: {
                    name: item.name,
                    username: item.username,
                    password: item.password,
                },
            },
            upsert: true,
        },
    }));

    return User.bulkWrite(operations, { ordered: false });
};

const updateOrCreateMembers = async () => {
    const userDocs = await User.find({}, { _id: true });
    const companyDocs = await Tenant.find({}, { _id: true });

    const operations = userCompanyCombinations.flatMap((item) => {
        const [rawUserId, rawCompanyId] = Object.entries(item)[0] ?? [];
        const userIndex: number = Number(rawUserId);
        const companyIndex: number = Number(rawCompanyId);

        const userObjectId: string | undefined = userDocs[userIndex]?.id;
        const companyObjectId: string | undefined =
            companyDocs[companyIndex]?.id;

        if (!userObjectId || !companyObjectId) {
            return [];
        }

        return [
            {
                updateOne: {
                    filter: {
                        userId: userObjectId,
                        tenantId: companyObjectId,
                    },
                    update: {
                        $setOnInsert: {
                            userId: userObjectId,
                            tenantId: companyObjectId,
                            role: users[userIndex]?.role || 'USER',
                        },
                    },
                    upsert: true,
                },
            },
        ];
    });

    return TenantMember.bulkWrite(operations);
};

setTimeout(async () => {
    try {
        const results = await Promise.all([
            updateOrCreateUsers(),
            updateOrCreateCompanies(),
        ]);

        await updateOrCreateMembers();
    } catch (e) {
        console.error(e);
    } finally {
        mongoose.disconnect();
    }
}, 2000);
