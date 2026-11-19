import { z } from 'zod';

const createUserSchema = z.object({
    name: z.string(),
    username: z.string(),
    password: z.string(),
});

export { createUserSchema };
