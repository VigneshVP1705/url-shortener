import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt.utils.js";
import jwt from "jsonwebtoken";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      message: "Authentication token is required",
    });
    return;
  }

  const token = authHeader.split(" ")[1];

 try {
const decoded = verifyToken(token);

if (
  typeof decoded === "string" ||
  typeof decoded.userId !== "string"
) {
  res.status(401).json({
    message: "Invalid authentication token",
  });
  return;
}

req.userId = decoded.userId;

next();
} catch (error) {
  if (error instanceof jwt.TokenExpiredError) {
    res.status(401).json({
      message: "Token has expired. Please login again.",
    });
    return;
  }

  res.status(401).json({
    message: "Invalid authentication token",
  });
  return;
}
};