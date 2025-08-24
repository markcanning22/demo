set -e

nx run-many --target=build

export AWS_ENDPOINT_URL=http://localhost:4566
export AWS_PROFILE=mc-local
export AWS_ENDPOINT_URL_S3=http://s3.localhost.localstack.cloud:4566

cdk bootstrap --require-approval never --output=apps/infra/dist/cdk-boot 000000000000/eu-west-2
cdk synth --output=apps/infra/dist/cdk-out
cdk deploy --app apps/infra/dist/cdk-out --all --require-approval never
