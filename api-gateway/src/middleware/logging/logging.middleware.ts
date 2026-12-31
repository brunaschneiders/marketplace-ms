import { Injectable, Logger, NestMiddleware } from '@nestjs/common';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: any, res: any, next: () => void) {
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('User-Agent') || '';
    const startTime = Date.now();

    this.logger.log(
      `Incoming request: ${method} ${originalUrl} - User-Agent: ${userAgent} - IP: ${ip} - Started at: ${startTime}`,
      'HTTP',
    );

    res.on('finish', () => {
      const { statusCode } = res;
      const contentLength = res.get('content-length');
      const duration = Date.now() - startTime;

      this.logger.log(
        `Outgoing response: ${method} ${originalUrl} - Status: ${statusCode} - Content-Length: ${contentLength}b - Duration: ${duration}ms`,
        'HTTP',
      );

      if (statusCode >= 400) {
        this.logger.error(
          `Error response: ${method} ${originalUrl} - Status: ${statusCode} - Content-Length: ${contentLength}b - Duration: ${duration}ms`,
          'HTTP',
        );
      }
    });

    // Log de erros
    res.on('error', (err: any) => {
      const duration = Date.now() - startTime;
      this.logger.error(
        `Response Error: ${method} ${originalUrl} - Error: ${err.message} - Duration: ${duration}ms`,
        'HTTP',
      );
    });

    // Log de timeout
    req.on('timeout', () => {
      const duration = Date.now() - startTime;
      this.logger.warn(
        `Request Timeout: ${method} ${originalUrl} - Duration: ${duration}ms`,
        'HTTP',
      );
    });

    next();
  }
}
