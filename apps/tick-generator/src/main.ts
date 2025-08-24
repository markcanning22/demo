import { KinesisClient, PutRecordCommand } from '@aws-sdk/client-kinesis';
import { getLogger } from '@demo/logger';

const client = new KinesisClient({
  endpoint: 'http://localhost:4566',
  region: 'eu-west-2',
});

const generateTick = (data: string) => {
  return client.send(
    new PutRecordCommand({
      StreamName: 'TradingStack-PriceTicks93B15729-2079e5a8',
      PartitionKey: '1',
      Data: new TextEncoder().encode(data),
    })
  );
};

(async () => {
  const logger = getLogger();

  while (true) {
    const data = Date.now().toString();

    await generateTick(data);
    logger.info({ data }, 'Tick generated');
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
})();
