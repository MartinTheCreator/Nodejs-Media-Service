/**
 * Retry interval in seconds: 1, 2, 4, 8
 */
const RETRY_INTERVAL = [1000, 2000, 4000, 8000];

const retryCommand = async (
    fn: () => Promise<any | void>,
    retry: number = 1,
): Promise<any> => {
    try {
        return await fn();
    } catch (err) {
        if (retry >= RETRY_INTERVAL.length) {
            throw err;
        }

        logger.error(err);
        logger.info(`Retrying in ${RETRY_INTERVAL[retry]}ms`);

        await new Promise((resolve) =>
            setTimeout(resolve, RETRY_INTERVAL[retry]),
        );

        return retryCommand(fn, retry + 1);
    }
};

export default retryCommand;
