const SEVEN_DAYS: number = 7 * 24 * 60 * 60;

/**
 *  httpOnly: true, // Prevents JavaScript from reading
 *  secure: true, // Sends only over HTTPS in production
 *  sameSite: 'strict', // Prevents CSRF attacks ('lax' if you need cross-site top-level navigation)
 *  path: // Restricts browser to ONLY send this cookie to your refresh endpoint
 *  maxAge: // expires in seconds
 */
class Cookie {
    public readonly httpOnly: boolean;
    public readonly secure: boolean;
    public readonly sameSite: string;
    public readonly path: string;
    public readonly maxAge: number;

    constructor({
        httpOnly = true,
        secure,
        sameSite,
        path,
        maxAge = SEVEN_DAYS,
    }: {
        httpOnly: boolean | undefined;
        secure: boolean;
        sameSite: string;
        path: string;
        maxAge: number;
    }) {
        this.httpOnly = httpOnly;
        this.sameSite = sameSite;
        this.path = path;
        this.maxAge = maxAge;

        this.secure =
            secure === undefined
                ? process.env.DEV === 'dev'
                    ? false
                    : true
                : false;
    }
}

export { Cookie };
