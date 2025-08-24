import { KinesisStreamEvent } from 'aws-lambda';
import { getLogger } from '@demo/logger';

const logger = getLogger();

export const handler = (event: KinesisStreamEvent) => {
  for (const record of event.Records) {
    try {
      logger.info(`Processed Kinesis Event - EventID: ${record.eventID}`);

      const data = Buffer.from(record.kinesis.data, 'base64').toString('utf-8');
      logger.info(`Record Data: ${data}`);
    } catch (err) {
      logger.error(`An error occurred ${err}`);
      throw err;
    }
    logger.info(`Successfully processed ${event.Records.length} records.`);
  }
};

logger.info('running');
