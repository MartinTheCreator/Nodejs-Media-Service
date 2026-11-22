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

redisClient.on('connect', () => console.log('Redis connected'));
redisClient.on('error', (err) =>
    console.error('Redis Client Error:', err.message),
);

if (!connectionPromise) {
    connectionPromise = retryCommand(() => redisClient.connect()).catch(
        (err) => {
            console.log(
                `Couldn't connect to Redis. Exiting with error message: ${err.message}`,
            );
            process.exit(1);
        },
    );
}

const cacheKey = (key: string) => `${APP_NAME}:cache:${key}`;
const sessionKey = (key: string) => `${APP_NAME}:session:${key}`;

export default redisClient;
export { cacheKey, sessionKey };
