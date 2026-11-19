import bcrypt from 'bcrypt';

const hashPassword = (password: string): Promise<string> => {
    return bcrypt.hash(password, 12);
};

const comparPassword = (
    hashedPassword: string,
    password: string,
): Promise<boolean> => {
    return bcrypt.compare(hashedPassword, password);
};

export default {
    hashPassword,
    comparPassword,
};
