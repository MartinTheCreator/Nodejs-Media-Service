import { createClient } from 'redis';
import retryCommand from '@/utils/retryCommand';

const APP_NAME: string = (process.env.APP_NAME || 'APP')
    .trim()
    .toLowerCase()
    .replace(' ', '_');

let connectionPromise: Promise<void> | null = null;

const redisClient = createClient({
    url: process.env.REDIS_URI || '',
    socket: {
        reconnectStrategy: false, // Custom retry command mechanism will be used
    },
});

redisClient.on('connect', () => logger.debug('Redis connected'));
redisClient.on('error', (err) => logger.error(err, 'Redis Client Error'));

if (!connectionPromise) {
    connectionPromise = retryCommand(() => redisClient.connect()).catch(
        (err) => {
            logger.error(
                err,
                "Couldn't connect to Redis. Exiting with error message",
            );
            process.exit(1);
        },
    );
}

const cacheKey = (key: string): string => `${APP_NAME}:cache:${key}`;
const sessionKey = (key: string): string => `${APP_NAME}:session:${key}`;
const tenantKey = (key: string): string => `${APP_NAME}:tenant:${key}`;
const mediaKey = (key: string): string => `${APP_NAME}:media:${key}`;

export default redisClient;
export { cacheKey, sessionKey, tenantKey, mediaKey };
