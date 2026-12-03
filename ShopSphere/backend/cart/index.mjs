import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

const TABLE_NAME = process.env.TABLE_NAME || "ShopSphere-Cart";
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const response = (statusCode, body) => ({
  statusCode,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body)
});

export const handler = async (event) => {
  try {
    const method = event.requestContext?.http?.method || event.httpMethod;
    if (method === "POST") {
      const body = typeof event.body === "string" ? JSON.parse(event.body) : (event.body || {});
      const userId = String(body.userId || "").trim();
      const productId = String(body.productId || "").trim();
      const quantity = Number(body.quantity);
      if (!userId || !productId || !Number.isInteger(quantity) || quantity < 1) {
        return response(400, { message: "userId, productId and a positive integer quantity are required" });
      }

      const item = { userId, productId, quantity, updatedAt: new Date().toISOString() };
      await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
      return response(200, { message: "Cart item saved successfully", item });
    }

    if (method === "GET") {
      const userId = String(event.queryStringParameters?.userId || "").trim();
      if (!userId) return response(400, { message: "userId query parameter is required" });
      const result = await ddb.send(new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "userId = :uid",
        ExpressionAttributeValues: { ":uid": userId }
      }));
      return response(200, {
        message: "Cart retrieved successfully",
        items: result.Items || []
      });
    }

    return response(405, { message: "Method not allowed" });
  } catch (error) {
    console.error("Cart error:", error);
    return response(500, { message: "Internal server error" });
  }
};
