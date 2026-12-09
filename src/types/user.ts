interface IUser {
    name: string;
    username: string;
    password: string;
    role?: string;
    status?: string;
    tenantSku?: string;
}

export type { IUser };
