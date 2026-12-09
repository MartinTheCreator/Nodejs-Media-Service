import type { Request, Response, NextFunction } from 'express';
import redisClient, { tenantKey } from '@/configs/redis';
import { tenantService } from '@/services';
import { Errors } from '@/utils';

const tenantMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    const hostnameSplitted: string[] = req.hostname.split('.');
    const tenantSku: string | undefined = req.hostname.startsWith('www')
        ? hostnameSplitted[1]
        : hostnameSplitted[0];

    if (!tenantSku) {
        throw new Errors.InvalidTenantError('Tenant missing');
    }

    const tenantRedisKey = tenantKey(tenantSku);
    if (await redisClient.hExists(tenantRedisKey, 'tenant_sku')) {
        logger.debug(`"${tenantSku}" found in redis.`);
        req.tenant = {
            sku: tenantSku,
        };
        next();
        return;
    }

    if (await tenantService.existsBySku(tenantSku)) {
        logger.debug(`"${tenantSku}" found in db, will hset in redis.`);
        await redisClient
            .multi()
            .hSet(tenantRedisKey, 'tenant_sku', tenantSku)
            .expire(tenantRedisKey, 3600)
            .exec();
        req.tenant = {
            sku: tenantSku,
        };
        next();
        return;
    }

    throw new Errors.InvalidTenantError('Invalid tenant');
};
export default tenantMiddleware;
