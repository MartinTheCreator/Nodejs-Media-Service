import jwt from 'jsonwebtoken';
import crypto from 'crypto';

import type { IAccessToken, IRefreshToken, ITokenParams } from '@/types/tokens';

const JWT_SECRET: string = process.env.JWT_SECRET || 'secret';
const JWT_ISSUER: string = process.env.JWT_ISSUER || 'http://localhost:3000';

class TokenService {
    private readonly iss: string;
    private readonly timeNow: number;

    constructor() {
        this.iss = JWT_ISSUER;
        this.timeNow = Math.floor(Date.now() / 1000);
    }

    generateAccessToken = ({
        sub,
        tenantSku,
        role,
        status,
    }: ITokenParams): string => {
        return jwt.sign(
            {
                sub,
                tenantSku,
                iss: this.iss,
                iat: this.timeNow,
                exp: this.timeNow + 5 * 60, // 5 minutes
                role,
                status,
                type: 'access',
            } as IAccessToken,
            JWT_SECRET,
        );
    };

    generateRefreshToken = ({ sub, tenantSku }: ITokenParams): string => {
        return jwt.sign(
            {
                sub,
                tenantSku,
                iss: this.iss,
                type: 'refresh',
                iat: this.timeNow,
                exp: this.timeNow + 7 * 24 * 60 * 60, // 7 days
            } as IRefreshToken,
            JWT_SECRET,
        );
    };

    generatePair({
        sub,
        tenantSku,
        role,
        status,
    }: {
        sub: string;
        tenantSku: string;
        role?: string;
        status?: string;
    }): {
        accessToken: string;
        refreshToken: string;
    } {
        return {
            accessToken: this.generateAccessToken({
                sub,
                tenantSku,
                role,
                status,
            }),
            refreshToken: this.generateRefreshToken({ sub, tenantSku }),
        };
    }

    static verifyToken(token: string) {
        return jwt.verify(token, JWT_SECRET);
    }

    static hashToken(token: string): string {
        return crypto.createHash('sha256').update(token).digest('base64url');
    }
}

export default TokenService;
