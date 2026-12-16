class AppError extends Error {
    public readonly statusCode: number;
    public readonly errors?: Array<any>;
    public readonly code?: string;

    constructor(
        message: string,
        statusCode: number = 500,
        code?: string,
        errors?: Array<any>,
    ) {
        super(message);
        this.statusCode = statusCode;

        if (code) this.code = code;
        if (errors) this.errors = errors;
    }
}

class ValidationError extends AppError {
    constructor(message: string, errors?: Array<any>) {
        super(message, 400, 'VALIDATION_ERROR', errors);
    }
}

class DuplicateError extends AppError {
    constructor(message: string, errors?: Array<any>) {
        super(message, 409, 'DUPLICATE_ERROR', errors);
    }
}

class NotFoundError extends AppError {
    constructor(message: string, errors?: Array<any>) {
        super(message, 404, 'NOT_FOUND', errors);
    }
}

class UnauthorizedError extends AppError {
    constructor(message: string) {
        super(message, 401, 'UNAUTHORIZED');
    }
}

class CorsNotAllowedError extends AppError {
    constructor(message: string) {
        super(message, 403);
    }
}

class InvalidTenantError extends AppError {
    constructor(message: string) {
        super(message, 400);
    }
}

class PostgresError extends AppError {
    constructor(message: string) {
        super(message, 400);
    }
}

class MethodNotSupported extends AppError {
    constructor(message: string) {
        super(message, 501);
    }
}

export default {
    AppError,
    ValidationError,
    DuplicateError,
    NotFoundError,
    UnauthorizedError,
    CorsNotAllowedError,
    InvalidTenantError,
    PostgresError,
    MethodNotSupported,
};
