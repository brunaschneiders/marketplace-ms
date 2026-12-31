import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { LoggingMiddleware } from './logging/logging.middleware.js';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // Maximum number of requests within the TTL - 100 requests per minute
      },
    ]),
  ],
  providers: [LoggingMiddleware],
  exports: [],
})
export class MiddlewareModule {}
