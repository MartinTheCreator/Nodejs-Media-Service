process.loadEnvFile();

import express from 'express';
import { createServer } from 'node:http';

import '@/configs/db';
import { healthRoutes, userRoutes } from '@/routes';
import {
    errorHandlerMiddlware,
    errorCreatorMiddleware,
} from '@/middlewares/errorMiddleware';

const PORT: string = process.env.PORT || '3000';
const app = express();

/**
 * Attaching body middlewares
 * */
app.use(express.json());

/**
 * Attaching routes
 */
app.use(healthRoutes);
app.use(userRoutes);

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
