import { Injectable, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { AuthErrorCode } from "../../../../shared/types";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      if (info?.name === "TokenExpiredError") {
        throw new UnauthorizedException({
          code: AuthErrorCode.TOKEN_EXPIRED,
          message: "Token has expired",
        });
      }
      
      throw new UnauthorizedException({
        code: AuthErrorCode.INVALID_TOKEN,
        message: info?.message ?? "Invalid token",
      });
    }
    
    return user;
  }
}