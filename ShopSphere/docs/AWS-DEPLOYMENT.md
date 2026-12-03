# AWS deployment notes

## Resources already used by the sandbox

- Region: `us-west-2`
- S3 bucket: `serverless-ecommerce-301`
- CloudFront: `d21t2yqrdgger2.cloudfront.net`
- API Gateway: `9jma2dcylf.execute-api.us-west-2.amazonaws.com`, stage `dev`
- DynamoDB: `ShopSphere-Products`, `ShopSphere-Cart`, `ShopSphere-Orders`

## API Gateway

Configure these routes and integrations:

```text
GET    /products  -> Products Lambda
POST   /products  -> Products Lambda
GET    /cart      -> Cart Lambda
POST   /cart      -> Cart Lambda
GET    /orders    -> Orders Lambda
POST   /orders    -> Orders Lambda
```

CORS allow origin for the current website:

```text
https://d21t2yqrdgger2.cloudfront.net
```

Allow methods `GET, POST, OPTIONS` and headers `content-type, authorization`. Deploy changes to the `dev` stage if automatic deployment is disabled.

## DynamoDB

Create the tables with the key schemas documented in the root README. The Lambda execution roles need the corresponding `Scan`/`PutItem` permissions for Products and `PutItem`/`Query` permissions for Cart and Orders.

## CloudFront / S3

The recorded distribution uses the S3 static website endpoint as a custom origin. If retaining that origin type, use the website endpoint configuration; do not attach S3 REST-origin OAC settings to an S3 website endpoint. For a stronger production architecture, migrate to a private S3 REST origin and configure CloudFront Origin Access Control as a separate change.
