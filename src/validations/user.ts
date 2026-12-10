import { z } from 'zod';
import { memberStatusList, memberRoleList } from '@/db/schema';

const createUserSchema = z.object({
    name: z.string().min(4),
    username: z.string().min(4),
    password: z.string().min(4),
});

const updateUserSchema = z.object({
    name: z.string().min(4).optional(),
    password: z.string().min(4).optional(),
    status: z.enum(memberStatusList).optional(),
});

const adminCreateUserSchema = z.object({
    name: z.string().min(4),
    username: z.string().min(4),
    password: z.string().min(4),
    status: z.enum(memberStatusList).optional(),
    role: z.enum(memberRoleList).optional(),
});

const adminUpdateUserSchema = z.object({
    name: z.string().min(4).optional(),
    password: z.string().min(4).optional(),
    status: z.enum(memberStatusList).optional(),
    role: z.enum(memberRoleList).optional(),
});

export {
    createUserSchema,
    updateUserSchema,
    adminUpdateUserSchema,
    adminCreateUserSchema,
};
