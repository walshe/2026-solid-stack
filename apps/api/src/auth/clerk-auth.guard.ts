// Verifies the Clerk-issued Bearer JWT on every protected route (JWKS-based,
// no shared secret to manage) and attaches the resolved userId to the request
// so downstream services/repositories can scope queries to it.
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { verifyToken } from "@clerk/backend";
import type { Request } from "express";

export interface AuthenticatedRequest extends Request {
  userId: string;
}

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = request.headers.authorization?.replace(/^Bearer\s+/i, "");
    if (!token) {
      throw new UnauthorizedException("Missing Bearer token");
    }

    try {
      const claims = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY,
      });
      request.userId = claims.sub; // Clerk user id — same value RLS policies check via auth.jwt()->>'sub'
      return true;
    } catch {
      throw new UnauthorizedException("Invalid Clerk token");
    }
  }
}
