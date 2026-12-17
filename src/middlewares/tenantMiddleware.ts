import type { Request, Response, NextFunction } from 'express';
import redisClient, { tenantKey } from '@/configs/redis';
import { tenantService } from '@/services';
import type { ITenantContext } from '@/types/tenant';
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
    const tenantCached = await redisClient.hGetAll(tenantRedisKey);

    if (tenantCached.id && tenantCached.sku) {
        logger.debug(`"${tenantSku}" found in redis.`);
        req.tenant = {
            id: Number(tenantCached.id),
            sku: tenantSku,
        } as ITenantContext;
        next();
        return;
    }

    const tenantDb = await tenantService.getBySku(tenantSku);
    if (tenantDb) {
        logger.debug(`"${tenantSku}" found in db, will hset in redis.`);
        await redisClient
            .multi()
            .hSet(tenantRedisKey, {
                id: tenantDb.id,
                sku: tenantSku,
            })
            .expire(tenantRedisKey, 3600)
            .exec();
        req.tenant = {
            id: tenantDb.id,
            sku: tenantSku,
        } as ITenantContext;
        next();
        return;
    }

    throw new Errors.InvalidTenantError('Invalid tenant');
};
export default tenantMiddleware;
