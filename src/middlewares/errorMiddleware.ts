import { type Request, type Response, type NextFunction } from 'express';
import { Errors } from '@/utils';
import { ZodError } from 'zod';
import mongoose from 'mongoose';

const buildZodErrorList = (err: ZodError) => {
    return err.issues?.map(({ path, message }) => ({
        field: path[0] || 'body',
        message,
    }));
};

const errorHandlerMiddlware = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    if (err instanceof Errors.AppError) {
        if (process.env.DEV === 'true') logger.debug(err.message, 'Error');

        res.status(err.statusCode).json({
            error: true,
            message: err.message,
            code: err.code,
            errors: err.errors,
        });
    } else {
        logger.error(err, 'Error');
        res.sendStatus(500);
    }
};

const errorCreatorMiddleware = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    if (err instanceof ZodError) {
        return next(
            new Errors.ValidationError(
                'Validation Error',
                buildZodErrorList(err),
            ),
        );
    } else if (
        err instanceof mongoose.mongo.MongoServerError &&
        err.code === 11000
    ) {
        return next(new Errors.DuplicateError('Duplicate resource'));
    }

    next(err);
};

export { errorHandlerMiddlware, errorCreatorMiddleware };
