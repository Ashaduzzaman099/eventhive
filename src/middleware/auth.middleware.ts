import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import type { UserRole } from "../types/auth.type.js";
import { AppError } from "../utils/app-error.js";

// Verify JWT
const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const authHeader = req.headers.authorization;

    // 1. Check authorization header
    if (!authHeader) {
      throw new AppError(401, "Authentication required");
    }

    // 2. Support Bearer and plain JWT
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      throw new AppError(401, "Invalid or expired token");
    }

    // 3. Check JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new AppError(500, "JWT configuration error");
    }

    // 4. Verify token
    const decoded = jwt.verify(token, jwtSecret);

    if (typeof decoded === "string") {
      throw new AppError(401, "Invalid or expired token");
    }

    const payload = decoded as JwtPayload;

    // 5. Validate required payload properties
    if (
      !Number.isInteger(payload.id) ||
      payload.id <= 0 ||
      !["attendee", "organizer"].includes(payload.role)
    ) {
      throw new AppError(401, "Invalid or expired token");
    }

    // 6. Attach authenticated user
    req.user = {
      id: payload.id as number,
      role: payload.role as UserRole,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    next(new AppError(401, "Invalid or expired token"));
  }
};

// Role-based authorization
export const authorizeRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "Authentication required"));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError(403, "Insufficient permissions"));
      return;
    }

    next();
  };
};

export const authMiddleware = {
  authenticate,
  authorizeRole,
};
