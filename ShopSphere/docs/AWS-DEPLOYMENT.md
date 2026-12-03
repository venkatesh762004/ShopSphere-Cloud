# ShopSphere – AWS Deployment Guide

## AWS Services Used

| AWS Service | Purpose |
|---|---|
| Amazon S3 | Frontend hosting |
| Amazon CloudFront | HTTPS content delivery |
| Amazon API Gateway | REST API |
| AWS Lambda | Backend processing |
| Amazon DynamoDB | Database |
| Amazon CloudWatch | Monitoring and alarms |

## Deployment Steps

### 1. Frontend – Amazon S3
- Create an S3 bucket.
- Upload `index.html`, `style.css`, and `app.js`.
- Enable static website hosting.

### 2. CloudFront
- Create a CloudFront distribution.
- Configure the S3 website endpoint as the origin.
- Set the default root object to `index.html`.
- Enable HTTPS delivery.

### 3. Backend – AWS Lambda
Create Lambda functions for:
- Products
- Cart
- Orders

Configure the required DynamoDB permissions for each function.

### 4. API Gateway
- Create the API routes.
- Integrate routes with their corresponding Lambda functions.
- Configure CORS to allow the CloudFront frontend origin.
- Deploy the API stage.

### 5. DynamoDB
Create tables for:
- Products
- Cart
- Orders

Enable point-in-time recovery for data protection.

### 6. CloudWatch
Configure Lambda error alarms to monitor backend failures.

## Deployment Verification

- Frontend loads through CloudFront HTTPS.
- Products API tested successfully.
- Cart API tested successfully.
- Orders API tested successfully.

## Important Security Notes

This is a demonstration deployment. Before production use, implement authentication, authorization, backend validation, and secure order-price calculations.

Never commit AWS credentials or secrets to GitHub.
