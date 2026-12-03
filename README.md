# ShopSphere

ShopSphere is a demo serverless e-commerce storefront built with HTML, CSS, JavaScript, AWS API Gateway, AWS Lambda, and DynamoDB.

## Repository structure

```text
ShopSphere/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── backend/
│   ├── package.json
│   ├── products/index.mjs
│   ├── cart/index.mjs
│   └── orders/index.mjs
├── docs/
│   └── AWS-DEPLOYMENT.md
├── .gitignore
└── README.md
```

## Existing sandbox configuration

These values reflect the configuration recorded while building the sandbox. Update them if you recreate the project in another AWS account or region.

| Resource | Value |
|---|---|
| AWS Region | `us-west-2` |
| API Gateway stage URL | `https://9jma2dcylf.execute-api.us-west-2.amazonaws.com/dev` |
| CloudFront website | `https://d21t2yqrdgger2.cloudfront.net/` |
| S3 frontend bucket | `serverless-ecommerce-301` |
| Products table | `ShopSphere-Products` |
| Cart table | `ShopSphere-Cart` |
| Orders table | `ShopSphere-Orders` |
| Demo user ID | `user001` |

The frontend `app.js` contains the API Gateway URL and the temporary demo user ID. For another environment, change `API_BASE` and configure a real identity provider before handling real users.

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/products` | List products |
| POST | `/products` | Create a product |
| GET | `/cart?userId=user001` | Read a user's cart |
| POST | `/cart` | Save a cart line |
| GET | `/orders?userId=user001` | Read a user's orders |
| POST | `/orders` | Place an order |

## DynamoDB key expectations

- `ShopSphere-Products`: partition key `productId` (String).
- `ShopSphere-Cart`: partition key `userId` (String), sort key `productId` (String).
- `ShopSphere-Orders`: partition key `userId` (String), sort key `orderId` (String).

## Lambda deployment notes

Each handler is an ES module named `index.mjs` and exports `handler`.

For each Lambda function:
1. Use a supported Node.js runtime.
2. Set handler to `index.handler`.
3. Set environment variable `TABLE_NAME` to the matching table name.
4. Attach an execution role that permits the required DynamoDB actions on that table.
5. Package the AWS SDK v3 dependencies from `backend/package.json` with the handler when your runtime does not provide them.

Install backend dependencies from the `backend` directory:

```bash
npm install
```

For Lambda ZIP deployment, create one ZIP per function containing that function's `index.mjs` and the installed `node_modules` dependency tree. Do not upload the entire repository as a Lambda deployment package.

## Frontend deployment

Upload the contents of `frontend/` to the S3 website bucket. The CloudFront distribution currently serves that bucket's website endpoint and has `index.html` as its default root object.

After uploading changed frontend files, create a CloudFront invalidation for `/*` if cached content does not update.

## Security and sandbox notes

- `user001` is a temporary shared demo identity, not authentication. Do not use it for real customer accounts.
- CORS is configured for the current CloudFront origin, but CORS is not authentication or authorization.
- Before real production use, add authentication/authorization (for example, Cognito/JWT authorizers), derive user IDs from verified identity claims rather than request bodies/query strings, validate prices server-side, and avoid trusting client-submitted order totals.
- Keep customer data and secrets out of the public frontend bucket and Git repository.
- PITR and CloudWatch alarms were enabled/configured during the sandbox readiness work; confirm their status in the AWS account before relying on them.

## Current scope

This is a sandbox/demo repository. It documents the known ShopSphere resource names, routes, frontend, and Lambda handler contracts. Compare the Lambda files with the deployed function source before redeploying them, especially if your deployed functions have been edited since the original setup.
