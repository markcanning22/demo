import { KinesisStreamEvent } from 'aws-lambda';
import { getLogger } from '@demo/logger';
import { Tick } from '@demo/types';
import {
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
} from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';

const logger = getLogger();

const ddb = new DynamoDBClient();

const updateBars = async (tick: Tick) => {
  const time = new Date(tick.ts);
  const bucket = new Date(
    Math.floor(time.getTime() / 10000) * 10000
  ).toISOString();
  const PK = `SYMBOL#${tick.symbol}`;
  const SK = `TS#${bucket}`;

  const currentBarItem = await ddb.send(
    new GetItemCommand({
      TableName: 'Bars1s',
      Key: marshall({ PK, SK }),
    })
  );

  logger.debug({ currentBarItem }, 'Current bar item');

  const currentBar = currentBarItem.Item
    ? unmarshall(currentBarItem.Item)
    : {
        PK,
        SK,
        symbol: tick.symbol,
        bucket,
        open: tick.price,
        high: tick.price,
        low: tick.price,
        close: tick.price,
        volume: 0,
      };

  currentBar.high = Math.max(currentBar.high, tick.price);
  currentBar.low = Math.min(currentBar.low, tick.price);
  currentBar.close = tick.price;
  currentBar.volume += 1;

  await ddb.send(
    new PutItemCommand({
      TableName: 'Bars1s',
      Item: marshall(currentBar),
    })
  );
};

export const handler = async (event: KinesisStreamEvent) => {
  logger.debug({ event }, 'Received event');

  for (const record of event.Records) {
    const tick = JSON.parse(
      Buffer.from(record.kinesis.data, 'base64').toString('utf8')
    ) as Tick;

    logger.debug({ tick }, `Received tick for ${tick.symbol}`);

    try {
      // Update bars
      await updateBars(tick);
      logger.info({ tick }, `Updated bars for ${tick.symbol}`);

      // TODO: Trigger AppSync mutation
    } catch (err) {
      logger.error({ err }, `Failed to update bars for ${tick.symbol}`);
    }
  }

  return {
    statusCode: 200,
  };
};
