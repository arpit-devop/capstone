# AWS Setup Guide — Medipot IoT Pipeline

This guide walks you through setting up the full ESP32 → AWS IoT Core → Lambda → DynamoDB pipeline.

## Prerequisites

- AWS Account with admin access
- AWS CLI installed and configured (`aws configure`)
- Node.js 18+ installed

## Step 1: Deploy CloudFormation Stack

This creates all AWS resources in one command:

```bash
cd medipot/aws

aws cloudformation deploy \
  --template-file cloudformation.yaml \
  --stack-name medipot-iot \
  --capabilities CAPABILITY_IAM \
  --region ap-south-1 \
  --parameter-overrides \
    BackendWebhookUrl=http://your-backend-url:5000/api/webhooks/vitals-alert \
    WebhookApiKey=your-random-key-here
```

After deployment, get the outputs:
```bash
aws cloudformation describe-stacks --stack-name medipot-iot --query 'Stacks[0].Outputs'
```

## Step 2: Create IoT Thing & Certificates

### 2a. Create a Thing
```bash
aws iot create-thing --thing-name medipot-esp32
```

### 2b. Create Certificate
```bash
aws iot create-keys-and-certificate \
  --set-as-active \
  --certificate-pem-outfile esp32-certificate.pem.crt \
  --public-key-outfile esp32-public.pem.key \
  --private-key-outfile esp32-private.pem.key
```

Save the certificate ARN from the output — you'll need it.

### 2c. Create IoT Policy
```bash
aws iot create-policy \
  --policy-name medipot-esp32-policy \
  --policy-document '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Action": [
          "iot:Connect",
          "iot:Publish"
        ],
        "Resource": [
          "arn:aws:iot:ap-south-1:*:client/medipot-esp32",
          "arn:aws:iot:ap-south-1:*:topic/medipot/vitals/*"
        ]
      }
    ]
  }'
```

### 2d. Attach Policy & Thing to Certificate
```bash
# Replace CERTIFICATE_ARN with the ARN from step 2b
aws iot attach-policy \
  --policy-name medipot-esp32-policy \
  --target CERTIFICATE_ARN

aws iot attach-thing-principal \
  --thing-name medipot-esp32 \
  --principal CERTIFICATE_ARN
```

### 2e. Get IoT Endpoint
```bash
aws iot describe-endpoint --endpoint-type iot:Data-ATS
```

Save this endpoint URL — it goes in the ESP32 config and simulator.

## Step 3: Create IoT Rule

This rule routes MQTT messages to the Lambda function:

```bash
# Get the Lambda ARN from CloudFormation outputs first
LAMBDA_ARN=$(aws cloudformation describe-stacks --stack-name medipot-iot \
  --query 'Stacks[0].Outputs[?OutputKey==`LambdaArn`].OutputValue' --output text)

aws iot create-topic-rule \
  --rule-name medipot_vitals_rule \
  --topic-rule-payload '{
    "sql": "SELECT * FROM '\''medipot/vitals/+'\''",
    "actions": [
      {
        "lambda": {
          "functionArn": "'$LAMBDA_ARN'"
        }
      }
    ],
    "ruleDisabled": false,
    "awsIotSqlVersion": "2016-03-23"
  }'

# Allow IoT to invoke Lambda
aws lambda add-permission \
  --function-name medipot-vitals-processor \
  --statement-id iot-rule \
  --action lambda:InvokeFunction \
  --principal iot.amazonaws.com
```

## Step 4: Deploy Lambda Code

```bash
cd aws/lambda
zip -r function.zip index.mjs
aws lambda update-function-code \
  --function-name medipot-vitals-processor \
  --zip-file fileb://function.zip
```

## Step 5: Configure ESP32

1. Copy the certificates from Step 2b into `esp32/certificates.h`
2. Update `esp32/config.h` with:
   - WiFi SSID and password
   - AWS IoT endpoint from Step 2e
   - Your MongoDB user ID
3. Flash the firmware to ESP32 using Arduino IDE

## Step 6: Configure Backend

Add to your `backend/.env`:
```env
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
DYNAMODB_VITALS_TABLE=medipot-vitals
WEBHOOK_API_KEY=your-random-key-here
VITALS_SOURCE=dynamodb
```

Install AWS SDK:
```bash
cd backend
npm install @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb
```

## Step 7: Test with Simulator

Before using real hardware, test the pipeline:

```bash
cd aws/simulator
npm install aws-iot-device-sdk-v2
node esp32-simulator.js
```

## Step 8: Verify Data Flow

1. Check DynamoDB table in AWS Console → Items should appear
2. Start backend: `npm run dev`
3. Open Flutter app → Dashboard should show real vitals
4. Trigger critical reading (simulator) → Alert should appear

## Cleanup

To remove all AWS resources:
```bash
aws cloudformation delete-stack --stack-name medipot-iot
aws iot delete-thing --thing-name medipot-esp32
# Delete certificates and policies as needed
```

## Cost Estimate (Free Tier)

| Service | Free Tier | Expected Usage |
|---------|-----------|----------------|
| DynamoDB | 25 GB + 25 WCU/RCU | ~1 MB/month |
| Lambda | 1M invocations/month | ~87K/month (1 read/30s) |
| IoT Core | 250K messages/month (first 12 months) | ~87K/month |
| **Total** | **$0/month** | Within free tier |
