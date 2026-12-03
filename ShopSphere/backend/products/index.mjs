import { randomUUID } from "crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";

const TABLE_NAME = process.env.TABLE_NAME || "ShopSphere-Products";
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const response = (statusCode, body) => ({
  statusCode,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body)
});

export const handler = async (event) => {
  try {
    const method = event.requestContext?.http?.method || event.httpMethod;
    if (method === "GET") {
      const result = await ddb.send(new ScanCommand({ TableName: TABLE_NAME }));
      return response(200, {
        message: "Products retrieved successfully",
        products: result.Items || []
      });
    }

    if (method === "POST") {
      const body = typeof event.body === "string" ? JSON.parse(event.body) : (event.body || {});
      const name = String(body.name || "").trim();
      const price = Number(body.price);
      if (!name || !Number.isFinite(price) || price < 0) {
        return response(400, { message: "Valid product name and non-negative price are required" });
      }

      const product = {
        productId: body.productId || randomUUID(),
        name,
        price,
        description: body.description || "",
        category: body.category || "Lifestyle",
        imageUrl: body.imageUrl || "",
        stock: Number.isFinite(Number(body.stock)) ? Number(body.stock) : 0,
        createdAt: new Date().toISOString()
      };
      await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: product }));
      return response(201, { message: "Product created successfully", product });
    }

    return response(405, { message: "Method not allowed" });
  } catch (error) {
    console.error("Products error:", error);
    return response(500, { message: "Internal server error" });
  }
};
