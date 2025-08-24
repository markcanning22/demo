import { KinesisClient, PutRecordsCommand } from '@aws-sdk/client-kinesis';
import { getLogger } from '@demo/logger';
import { randomUUID } from 'node:crypto';
import { Tick } from '@demo/types';

const logger = getLogger();

const symbols = ['APPL', 'MSFT', 'TSLA', 'AMZN', 'META'];

const state = Object.fromEntries(
  symbols.map((symbol) => [symbol, 200 + Math.random() * 100])
);

const client = new KinesisClient({
  endpoint: 'http://localhost:4566',
  region: 'eu-west-2',
});

const generateTick = (symbol: string): Tick => {
  const drift = (Math.random() - 0.5) * 0.5;
  state[symbol] = Math.max(1, state[symbol] + drift);

  return {
    id: randomUUID(),
    symbol,
    price: Math.round(state[symbol] * 100) / 100,
    ts: new Date().toISOString(),
  };
};

const loop = async () => {
  const perSymbol = Math.max(1, Math.floor(5 / symbols.length));

  const batch = symbols.flatMap((symbol) =>
    Array.from({ length: perSymbol }, () => generateTick(symbol))
  );

  await client.send(
    new PutRecordsCommand({
      StreamName: 'PriceTicks', // @TODO: Replace hardcoded ID
      Records: batch.map((tick) => ({
        PartitionKey: tick.symbol,
        Data: Buffer.from(JSON.stringify(tick)),
      })),
    })
  );

  logger.info({ batch }, `Successfully processed ${batch.length} records.`);

  setTimeout(loop, 1000);
};

logger.info('running');

loop().catch((err) => {
  logger.error(err);

  process.exit(1);
});
