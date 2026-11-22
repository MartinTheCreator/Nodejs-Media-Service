import bcrypt from 'bcrypt';

const hashPassword = (password: string): Promise<string> => {
    return bcrypt.hash(password, 12);
};

const comparePassword = (
    hashedPassword: string,
    password: string,
): Promise<boolean> => {
    return bcrypt.compare(password, hashedPassword);
};

export default {
    hashPassword,
    comparePassword,
};
