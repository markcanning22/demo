import { Logger, pino } from 'pino';
import { DateTime } from 'luxon';

let logger: Logger;

export const getLogger = (): Logger => {
  if (logger) {
    return logger;
  }

  logger = pino({
    level: process.env.LOG_LEVEL || 'info',
    timestamp: () => `,"time":"${DateTime.now().toISO()}"`,
    formatters: {
      level: (label) => {
        return { level: label };
      },
    },
  });

  return logger;
};
