import { z } from 'zod';

const loginSchema = z.object({
    username: z.string().min(4),
    password: z.string().min(4),
});

export { loginSchema };
