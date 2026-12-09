import { type Model, type HydratedDocument } from 'mongoose';

interface IUser {
    name: string;
    username: string;
    password: string;
    role?: string;
    status?: string;
    tenantSku?: string;
}

type UserDocument = HydratedDocument<IUser, IUserMethods>;
type UserModel = Model<IUser, {}, IUserMethods, IUserStatics, UserDocument>;

interface IUserMethods {
    comparePassword(password: string): Promise<boolean>;
}

interface IUserStatics {
    findByUsernameWithTenant({
        username,
        tenantSku,
    }: {
        username: string;
        tenantSku: string;
    }): Promise<UserDocument | null>;
}

export type { UserModel, UserDocument, IUser, IUserMethods, IUserStatics };
