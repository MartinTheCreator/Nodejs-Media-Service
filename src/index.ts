import express from 'express';
import { createServer } from 'node:http';
import cookieParse from 'cookie-parser';
import helmet from 'helmet';

import '@/configs';
import {
    healthRoutes,
    userRoutes,
    authRoutes,
    adminRoutes,
    tenantRoutes,
    mediaRoutes,
} from '@/routes';
import {
    tenantMiddleware,
    loggerMiddleware,
    errorHandlerMiddlware,
    errorCreatorMiddleware,
    corsMiddleware,
} from '@/middlewares';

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
app.use(corsMiddleware);
// TODO: ADD RATE LIMITER
app.use(cookieParse());
app.use(express.json());

/**
 * Attaching routes
 */
app.use('/api/admin/tenants', tenantRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/media', mediaRoutes);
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
