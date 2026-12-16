import type { IStorage } from '@/types/storage';
import LocalStorage from './localStorage';

/**
 * Returns the storage adapter configured for the current environment.
 * TODO: Add logic for other storage providers (e.g., S3).
 */
const createStorageDriver = (): IStorage => {
    switch (process.env.STORAGE_PROVIDER) {
        case 'local':
            return new LocalStorage();
        default:
            return new LocalStorage();
    }
};

let storage = createStorageDriver();

export default storage;
export { LocalStorage };
