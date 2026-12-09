declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                role: string;
                sessionId?: string;
                permissions?: string[];
            };
            tenant: {
                sku: string;
            };
        }
    }
}

export {};
