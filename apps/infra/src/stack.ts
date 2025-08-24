import { Duration, RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Stream } from 'aws-cdk-lib/aws-kinesis';
import {
  Runtime,
  StartingPosition,
  Function as LambdaFunction,
  Code,
} from 'aws-cdk-lib/aws-lambda';
import { KinesisEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import { AttributeType, BillingMode, Table } from 'aws-cdk-lib/aws-dynamodb';
/*import { AttributeType, BillingMode, Table } from 'aws-cdk-lib/aws-dynamodb';
import { RestApi, LambdaIntegration } from 'aws-cdk-lib/aws-apigateway';
import { Runtime, StartingPosition } from 'aws-cdk-lib/aws-lambda';
import { EventBus, Rule } from 'aws-cdk-lib/aws-events';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { DefinitionBody, StateMachine } from 'aws-cdk-lib/aws-stepfunctions';
import { SfnStateMachine } from 'aws-cdk-lib/aws-events-targets';*/

export class TradingStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const bars1sTable = new Table(this, 'Bars1sTable', {
      tableName: 'Bars1s',
      partitionKey: { name: 'PK', type: AttributeType.STRING },
      sortKey: { name: 'SK', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const priceTicksStream = new Stream(this, 'PriceTicks', {
      shardCount: 1,
      streamName: 'PriceTicks',
    });

    const tickConsumerLambda = new LambdaFunction(this, 'TickConsumerLambda', {
      functionName: 'TickConsumer',
      code: Code.fromAsset('apps/tick-consumer/dist'),
      handler: 'main.handler',
      runtime: Runtime.NODEJS_22_X,
      timeout: Duration.seconds(30),
      environment: {
        LOG_LEVEL: 'debug',
      },
    });

    bars1sTable.grantWriteData(tickConsumerLambda);

    tickConsumerLambda.addEventSource(
      new KinesisEventSource(priceTicksStream, {
        batchSize: 100,
        startingPosition: StartingPosition.TRIM_HORIZON,
      })
    );

    // DynamoDB tables
    /*const ordersTable = new Table(this, 'Orders', {
      partitionKey: { name: 'OrderID', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
    });

    const lastPriceTable = new Table(this, 'LastPrice', {
      partitionKey: { name: 'Symbol', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
    });

    // Order API
    const orderApi = new RestApi(this, 'OrderApi', {
      deployOptions: {
        stageName: 'production',
      },
    });

    const orderApiLambda = new NodejsFunction(this, 'OrderApiLambda', {
      entry: 'apps/backend/lambda.js',
      runtime: Runtime.NODEJS_22_X,
    });

    ordersTable.grantWriteData(orderApiLambda);
    lastPriceTable.grantWriteData(orderApiLambda);

    const wildcardResource = orderApi.root.addResource('*');

    wildcardResource.addMethod('ANY', new LambdaIntegration(orderApiLambda));

    // Tick consumer
    const tickConsumerLambda = new NodejsFunction(this, 'TickConsumerLambda', {
      entry: 'apps/backend/lambda.js',
      runtime: Runtime.NODEJS_22_X,
    });

    lastPriceTable.grantWriteData(tickConsumerLambda);

    tickConsumerLambda.addEventSource(
      new KinesisEventSource(priceTicksStream, {
        batchSize: 100,
        startingPosition: StartingPosition.TRIM_HORIZON,
      })
    );

    // Order workflow
    const bus = new EventBus(this, 'Bus');

    const validateLambda = new NodejsFunction(this, 'ValidateLambda', {
      entry: 'apps/backend/handlers/validate.js',
      runtime: Runtime.NODEJS_22_X,
    });

    const reserveLambda = new NodejsFunction(this, 'ReserveLambda', {
      entry: 'apps/backend/handlers/reserve.js',
      runtime: Runtime.NODEJS_22_X,
    });

    const routeLambda = new NodejsFunction(this, 'RouteLambda', {
      entry: 'apps/backend/handlers/route.js',
      runtime: Runtime.NODEJS_22_X,
    });

    const persistLambda = new NodejsFunction(this, 'PersistLambda', {
      entry: 'apps/backend/handlers/persist.js',
      runtime: Runtime.NODEJS_22_X,
    });

    const definition = new LambdaInvoke(this, 'Validate', {
      lambdaFunction: validateLambda,
      resultPath: '$.validate',
    })
      .next(
        new LambdaInvoke(this, 'Reserve', {
          lambdaFunction: reserveLambda,
          resultPath: '$.reserve',
        })
      )
      .next(
        new LambdaInvoke(this, 'Route', {
          lambdaFunction: routeLambda,
          resultPath: '$.route',
        })
      )
      .next(
        new LambdaInvoke(this, 'Persist', {
          lambdaFunction: persistLambda,
          resultPath: '$.persist',
        })
      );

    const stateMachine = new StateMachine(this, 'OrderWorkflow', {
      definitionBody: DefinitionBody.fromChainable(definition),
    });

    new Rule(this, 'OnOrderPlaced', {
      eventBus: bus,
      eventPattern: {
        detailType: ['OrderPlaced'],
        source: ['trading.orders'],
      },
      targets: [new SfnStateMachine(stateMachine)],
    });*/

    // Outputs
    /*new CfnOutput(this, 'ApiUrl', { value: orderApi.urlForPath('/dev') });
    new CfnOutput(this, 'PricesEndpoint', {
      value: orderApi.urlForPath('/dev/prices'),
    });
    new CfnOutput(this, 'OrdersEndpoint', {
      value: orderApi.urlForPath('/dev/orders'),
    });*/
  }
}
