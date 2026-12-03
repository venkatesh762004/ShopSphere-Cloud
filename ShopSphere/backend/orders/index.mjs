import { randomUUID } from "crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

const TABLE_NAME = process.env.TABLE_NAME || "ShopSphere-Orders";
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
      const items = Array.isArray(body.items) ? body.items : [];
      const totalAmount = Number(body.totalAmount ?? 0);
      if (!userId || !items.length || !Number.isFinite(totalAmount) || totalAmount < 0) {
        return response(400, { message: "userId, non-empty items, and a valid non-negative totalAmount are required" });
      }

      const order = {
        userId,
        orderId: randomUUID(),
        items,
        totalAmount,
        status: "PLACED",
        createdAt: new Date().toISOString()
      };
      await ddb.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: order,
        ConditionExpression: "attribute_not_exists(orderId)"
      }));
      return response(201, { message: "Order placed successfully", order });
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
        message: "Orders retrieved successfully",
        orders: result.Items || []
      });
    }

    return response(405, { message: "Method not allowed" });
  } catch (error) {
    console.error("Orders error:", error);
    return response(500, { message: "Internal server error" });
  }
};
