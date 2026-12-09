process.loadEnvFile();

import express from 'express';
import { createServer } from 'node:http';
import cookieParse from 'cookie-parser';
import helmet from 'helmet';
import cors, { type CorsOptions } from 'cors';
import '@/configs';

import { healthRoutes, userRoutes, authRoutes, adminRoutes } from '@/routes';
import {
    tenantMiddleware,
    loggerMiddleware,
    errorHandlerMiddlware,
    errorCreatorMiddleware,
} from '@/middlewares';
import Errors from '@/utils/errors';

const PORT: string = process.env.PORT || '3000';
const app = express();

/**
 * Attaching middlewares
 */
app.use(tenantMiddleware);
app.use(loggerMiddleware);
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
);

const allowedOrigins: string[] = ['http://localhost:3001'];
const corsOptions: CorsOptions = {
    origin: (origin: string | undefined, cb) => {
        if (!origin || allowedOrigins.includes(origin)) {
            cb(null, true);
        } else {
            cb(new Errors.CorsNotAllowedError('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
};
app.use(cors(corsOptions));

// RATE LIMITING
app.use(cookieParse());
app.use(express.json());

/**
 * Attaching routes
 */
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api', healthRoutes);
/**
 * Attaching Error middleware when catchAsync throws
 */
app.use(errorCreatorMiddleware);
app.use(errorHandlerMiddlware);

/**
 * Running HTTP server
 */
createServer(app)
    .listen(PORT, () => {
        logger.debug(`Server running on http://localhost:${PORT}`);
    })
    .on('error', (err) => {
        logger.error(err, 'Server error');
        process.exit(1);
    });
