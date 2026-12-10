import { z } from 'zod';

const createTenantSchema = z.object({
    name: z.string().min(1).max(255),
});

const updateTenantSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    sku: z.string().min(1).max(255).optional(),
});

export { createTenantSchema, updateTenantSchema };
