declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                role: string;
                sessionId?: string;
                permissions?: string[];
            };
            tenant_id?: string;
        }
    }
}

export {};
