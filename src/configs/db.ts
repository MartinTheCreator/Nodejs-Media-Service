import mongoose from 'mongoose';
import retryCommand from '@/utils/retryCommand';

const MONGO_URI = process.env.MONGO_URI || '';

let connectionPromise: Promise<any> | null = null;

if (!connectionPromise) {
    connectionPromise = retryCommand(async () => {
        try {
            const client = await mongoose.connect(MONGO_URI, {
                maxPoolSize: 10,
                minPoolSize: 2,
                maxIdleTimeMS: 30000,
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            });

            console.log('Mongodb connection running...');
            return client;
        } catch (err) {
            throw err;
        }
    }).catch((err) => {
        console.log(
            `Couldn't connect to MongoDB. Exiting with error message: ${err.message}`,
        );
        process.exit(1);
    });
}
