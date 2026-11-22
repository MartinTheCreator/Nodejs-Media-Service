import { type Request, type Response, type NextFunction } from 'express';

const loggerMiddleware = (req: Request, res: Response, next: NextFunction) => {
    logger.info(`[${req.method}] ${req.host}${req.path}`);

    next();
};

export default loggerMiddleware;
