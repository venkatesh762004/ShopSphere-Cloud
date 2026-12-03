# ShopSphere – Serverless E-Commerce Platform

A cloud-based e-commerce application built using **AWS serverless services**. ShopSphere provides a storefront with product browsing, shopping cart, and order management.

## Project Overview

ShopSphere demonstrates how to build and deploy a scalable e-commerce application using AWS managed services.

## Architecture

- **Amazon S3** – Frontend static website hosting
- **Amazon CloudFront** – Content delivery and HTTPS
- **Amazon API Gateway** – REST API endpoints
- **AWS Lambda** – Serverless backend processing
- **Amazon DynamoDB** – NoSQL data storage
- **Amazon CloudWatch** – Monitoring and error alarms

## Features

- Product listing and retrieval
- Shopping cart operations
- Order creation and retrieval
- REST API integration
- CloudFront HTTPS delivery
- Serverless backend architecture

## Project Structure

```text
ShopSphere/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── backend/
│   ├── products/
│   ├── cart/
│   ├── orders/
│   └── package.json
├── docs/
│   └── AWS-DEPLOYMENT.md
├── .gitignore
└── README.md
```

## AWS Deployment

The application was deployed using:

1. Amazon S3 for frontend hosting
2. Amazon CloudFront for HTTPS delivery
3. API Gateway for backend API access
4. Lambda functions for application logic
5. DynamoDB for persistent data storage

## Testing Status

- Products API: Passed
- Cart API: Passed
- Orders API: Passed
- Frontend loading: Passed
- CloudFront HTTPS: Passed

## Security Considerations

This is a demonstration project. Before production use:

- Implement user authentication and authorization.
- Validate all input on the backend.
- Calculate order prices on the server.
- Restrict API access appropriately.
- Never commit credentials, secrets, or customer data.

## Author

Developed as an AWS Serverless E-Commerce project.

**Technologies:** AWS | JavaScript | HTML | CSS | DynamoDB | REST API
