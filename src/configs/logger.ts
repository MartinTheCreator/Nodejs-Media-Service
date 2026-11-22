import pino, { type Logger, type LoggerOptions } from 'pino';

const isDev = process.env.DEV === 'true';
const loggerOptions: LoggerOptions = {
    level: isDev ? 'debug' : 'info',
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
        paths: [
            'req.headers.authorization',
            'req.headers.cookie',
            '*.password',
            '*.token',
        ],
        censor: '[REDACTED]',
    },
};

const destination = isDev
    ? undefined
    : pino.destination({
          dest: 1,
          minLength: 4096, // 4KB
          sync: false,
      });

const logger: Logger = isDev
    ? pino({
          ...loggerOptions,
          transport: {
              target: 'pino-pretty',
              options: {
                  colorize: true,
                  translateTime: 'SYS:standard',
                  ignore: 'pid,hostname',
              },
          },
      })
    : pino(
          loggerOptions,
          pino.destination({
              dest: 1,
              minLength: 4096,
              sync: false,
          }),
      );

globalThis.logger = logger;

export default logger;
