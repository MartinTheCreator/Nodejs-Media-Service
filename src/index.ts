process.loadEnvFile();

import express from 'express';
import { createServer } from 'node:http';
import cookieParse from 'cookie-parser';

import '@/configs/db';
import '@/configs/redis';
import { healthRoutes, userRoutes, authRoutes } from '@/routes';
import {
    errorHandlerMiddlware,
    errorCreatorMiddleware,
} from '@/middlewares/errorMiddleware';

const PORT: string = process.env.PORT || '3000';
const app = express();

/**
 * Attaching Cookie middleware
 */
app.use(cookieParse());

/**
 * Attaching body middlewares
 * */
app.use(express.json());

/**
 * Attaching routes
 */
app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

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
        console.log(`Server running on http://localhost:${PORT}`);
    })
    .on('error', (err) => {
        console.log('Server error:', err);
        process.exit(1);
    });
