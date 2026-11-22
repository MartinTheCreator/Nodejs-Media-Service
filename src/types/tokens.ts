interface IToken {
    sub: string | number;
    type: string;
    iat: number;
    exp: number;
}

interface IAccessToken extends IToken {
    iss: string;
    role: string;
    jti?: string | number;
}

interface IRefreshToken extends IToken {}

export type { IToken, IAccessToken, IRefreshToken };
