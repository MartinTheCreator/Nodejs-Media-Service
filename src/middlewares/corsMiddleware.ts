import cors, { type CorsOptions } from 'cors';
import Errors from '@/utils/errors';

const allowedOrigins = process.env.ALLOWED_ORIGIN?.split(',') ?? [];
if (!allowedOrigins.length && process.env.DEV !== 'true') {
    throw new Error('ALLOWED_ORIGIN must be set in production');
}
const corsOptions: CorsOptions = {
    origin: (origin: string | undefined, cb) => {
        // Allow requests with no origin (e.g., Postman, curl, server-to-server) only in dev
        if (!origin) {
            process.env.DEV === 'true'
                ? cb(null, true)
                : cb(new Errors.CorsNotAllowedError('Origin header required'));
            return;
        }
        if (allowedOrigins?.includes(origin)) {
            cb(null, true);
        } else {
            cb(new Errors.CorsNotAllowedError('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
} as const;

const corsMiddleware = cors(corsOptions);

export default corsMiddleware;
