// Add User type
const serializeUser = (user: any) => {
    return {
        id: user.id,
        name: user.name,
        username: user.username,
        status: user.status,
        role: user.role,
        tenantId: user.tenantId,
    };
};

export { serializeUser };
