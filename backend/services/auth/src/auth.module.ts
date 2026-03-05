import { Logger, Module, OnModuleInit } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { ThrottlerModule } from "@nestjs/throttler";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { authConfig, validateConfig } from "./config/auth.config";

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.register({
      secret: authConfig.jwt.secret,
      signOptions: {
        expiresIn: authConfig.jwt.expiresIn,
      },
    }),
    ThrottlerModule.forRoot([
      {
        name: "login",
        ttl: 60_000,   // 1 minute window
        limit: 5,       // 5 attempts per minute on login
      },
      {
        name: "default",
        ttl: 60_000,
        limit: 30,       // 30 requests/min for general endpoints
      },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule implements OnModuleInit {
  private readonly logger = new Logger(AuthModule.name);

  onModuleInit() {
    validateConfig();
    this.logger.log('Module initialized successfully');
  }
}