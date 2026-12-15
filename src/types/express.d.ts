declare global {
    namespace Express {
        interface Request {
            user: {
                id: number;
                role: string;
            };
            tenant: {
                id: number;
                sku: string;
            };
        }
    }
}

export {};
