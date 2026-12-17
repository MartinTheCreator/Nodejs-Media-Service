import { type Role } from '@/configs';
import { memberStatusList } from '@/db/schema';

interface IUser {
    name: string;
    username: string;
    password: string;
    role?: string;
    status?: string;
    tenantSku?: string;
}

interface IUserWithTenant {
    id: number;
    name: string;
    username: string;
    password: string;
    status: (typeof memberStatusList)[number];
    role: Role;
    tenantId: number;
}

interface IAuthenticatedUser {
    id: number;
    name: string;
    username: string;
    status: IUserWithTenant['status'];
    role: IUserWithTenant['role'];
    tenantId: number;
}

interface IUserContext {
    id: number;
    role: string;
    status: string;
}

export type { IUser, IUserWithTenant, IAuthenticatedUser, IUserContext };
