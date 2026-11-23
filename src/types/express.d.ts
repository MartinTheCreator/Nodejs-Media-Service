declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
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
