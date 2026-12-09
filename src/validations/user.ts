import { z } from 'zod';

const createUserSchema = z.object({
    name: z.string(),
    username: z.string(),
    password: z.string(),
});

const updateUserSchema = z.object({
    name: z.string().optional(),
    password: z.string().optional(),
    status: z.string().optional(),
});

const adminUpdateUserSchema = z.object({
    name: z.string().optional(),
    password: z.string().optional(),
    status: z.string().optional(),
    role: z.string().optional(),
});

export { createUserSchema, updateUserSchema, adminUpdateUserSchema };
