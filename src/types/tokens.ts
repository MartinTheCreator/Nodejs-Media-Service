type TokenType = 'access' | 'refresh';

interface IToken {
    sub: string | number;
    type: TokenType;
    iat: number;
    exp: number;
    tenantSku: string;
}

interface IAccessToken extends IToken {
    iss: string;
    role: string;
    status: string;
    jti?: string | number;
}

interface IRefreshToken extends IToken {}

interface ITokenParams {
    sub: string;
    tenantSku: string;
    role?: string | undefined;
    status?: string | undefined;
}

export type { IToken, IAccessToken, IRefreshToken, ITokenParams };
