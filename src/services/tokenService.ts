import jwt from 'jsonwebtoken';
import crypto from 'crypto';

import type { IAccessToken, IRefreshToken, ITokenParams } from '@/types/tokens';

const JWT_ALGORITHM = 'HS256' as const;

function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        if (process.env.DEV === 'true') {
            return 'dev-secret-change-in-production';
        }
        throw new Error('JWT_SECRET must be set in production');
    }
    return secret;
}

function getJwtIssuer(): string {
    const issuer = process.env.JWT_ISSUER;
    if (!issuer) {
        if (process.env.DEV === 'true') {
            return `http://localhost:${process.env.PORT || 3000}`;
        }
        throw new Error('JWT_ISSUER must be set in production');
    }
    return issuer;
}

class TokenService {
    private readonly iss: string;
    private readonly secret: string;

    constructor() {
        this.iss = getJwtIssuer();
        this.secret = getJwtSecret();
    }

    private getTimeNow = (): number => Math.floor(Date.now() / 1000);

    generateAccessToken = ({
        sub,
        tenantSku,
        role,
        status,
    }: ITokenParams): string => {
        const now = this.getTimeNow();
        return jwt.sign(
            {
                sub,
                tenantSku,
                iss: this.iss,
                iat: now,
                exp: now + 5 * 60, // 5 minutes
                role,
                status,
                type: 'access',
            } as IAccessToken,
            this.secret,
            { algorithm: JWT_ALGORITHM },
        );
    };

    generateRefreshToken = ({ sub, tenantSku }: ITokenParams): string => {
        const now = this.getTimeNow();
        return jwt.sign(
            {
                sub,
                tenantSku,
                iss: this.iss,
                type: 'refresh',
                iat: now,
                exp: now + 7 * 24 * 60 * 60, // 7 days
            } as IRefreshToken,
            this.secret,
            { algorithm: JWT_ALGORITHM },
        );
    };

    generatePair = ({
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
    } => {
        return {
            accessToken: this.generateAccessToken({
                sub,
                tenantSku,
                role,
                status,
            }),
            refreshToken: this.generateRefreshToken({ sub, tenantSku }),
        };
    };

    verifyAccessToken = (token: string): IAccessToken => {
        const decoded = jwt.verify(token, this.secret, {
            algorithms: [JWT_ALGORITHM],
            issuer: this.iss,
        }) as IAccessToken;

        if (decoded.type !== 'access') {
            throw new Error('Invalid token type: expected access token');
        }
        return decoded;
    };

    verifyRefreshToken = (token: string): IRefreshToken => {
        const decoded = jwt.verify(token, this.secret, {
            algorithms: [JWT_ALGORITHM],
            issuer: this.iss,
        }) as IRefreshToken;

        if (decoded.type !== 'refresh') {
            throw new Error('Invalid token type: expected refresh token');
        }
        return decoded;
    };

    hashToken(token: string): string {
        return crypto.createHash('sha256').update(token).digest('base64url');
    }
}

const tokenService = new TokenService();
export default tokenService;
