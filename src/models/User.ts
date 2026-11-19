import { Schema, model } from 'mongoose';
import { PasswordUtil } from '@/utils';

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
    { timestamps: true },
);

userSchema.pre('save', async function (): Promise<void> {
    if (!this.isModified('password')) return;

    this.password = await PasswordUtil.hashPassword(this.password);
});

userSchema.methods.comparePassword = async function (
    password: string,
): Promise<boolean> {
    return PasswordUtil.comparPassword(this.password, password);
};

export default model('User', userSchema);
