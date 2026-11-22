interface IUser {
    name: string;
    username: string;
    password: string;
    role?: string;
    status?: string;
}

interface IUserMethods {
    comparePassword(password: string): Promise<boolean>;
}

export { type IUser, type IUserMethods };
