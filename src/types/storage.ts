interface IStorage {
    upload(...args: unknown[]): Promise<void>;
    get(...args: unknown[]): Promise<void>;
    stream(...args: unknown[]): Promise<void>;
}

export type { IStorage };
