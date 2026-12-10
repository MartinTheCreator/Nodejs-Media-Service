import { z } from 'zod';
import { memberStatusList, memberRoleList } from '@/db/schema';

const createUserSchema = z.object({
    name: z.string(),
    username: z.string(),
    password: z.string(),
});

const updateUserSchema = z.object({
    name: z.string().optional(),
    password: z.string().optional(),
    status: z.enum(memberStatusList).optional(),
});

const adminUpdateUserSchema = z.object({
    name: z.string().optional(),
    password: z.string().optional(),
    status: z.enum(memberStatusList).optional(),
    role: z.enum(memberRoleList).optional(),
});

export { createUserSchema, updateUserSchema, adminUpdateUserSchema };
