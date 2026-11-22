import { Schema, model, type Model } from 'mongoose';
import { PasswordUtil } from '@/utils';

interface IUser {
    name: string;
    username: string;
    password: string;
}

interface IUserMethods {
    comparePassword(password: string): Promise<boolean>;
}

type UserModel = Model<IUser, {}, IUserMethods>;

const userSchema = new Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },
        username: {
            type: String,
            required: [true, 'Username is required'],
            unique: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            select: false,
        },
    },
    {
        timestamps: true,
        toJSON: {
            transform: (_doc: any, ret: Record<string, any>) => {
                const { password, __v, ...safeRet } = ret;
                return safeRet;
            },
        },
    },
);

userSchema.pre('save', async function (): Promise<void> {
    if (!this.isModified('password')) return;

    this.password = await PasswordUtil.hashPassword(this.password);
});

userSchema.methods.comparePassword = async function (
    password: string,
): Promise<boolean> {
    return PasswordUtil.comparePassword(this.password, password);
};

export default model<IUser, UserModel>('User', userSchema);
