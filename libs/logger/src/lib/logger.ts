import { Logger, pino } from 'pino';

export const getLogger = (): Logger => {
  return pino({
    level: process.env.LOG_LEVEL || 'info',
  });
};
