import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import helmet from 'helmet';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.use(
    helmet({
      //evita injection de código malicioso e ataques de cross-site scripting (XSS)
      contentSecurityPolicy: {
        directives: {
          // self: permite recursos do mesmo domínio,
          // unsafe-inline: permite scripts inline, ex.: <script>console.log('Hello, World!');</script>, style="color: red;"
          // cdn.jsdelivr.net: permite recursos de cdn.jsdelivr.net
          // none: bloqueia todos os recursos de um determinado tipo (ex.: object-src 'none' bloqueia todos os objetos)
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      }, // Disable CSP for simplicity; adjust as needed for production

      crossOriginEmbedderPolicy: false, // Disable COEP for simplicity; adjust as needed for production

      // força o navegador a usar HTTPS para todas as requisições, incluindo subdomínios, por um período de tempo especificado (maxAge)
      hsts: {
        maxAge: 31536000, // 1 year
        includeSubDomains: true,
        preload: true, // indica que o site deve ser incluído na lista de pré-carregamento do HSTS mantida pelos navegadores
      },
    }),
  );

  app.enableCors({
    origin: (origin: any, callback: any) => {
      // Allow requests with no origin (like mobile apps or curl requests - postman, etc.)
      if (!origin) return callback(null, true);

      const allowedOrigins = process.env.CORS_ORIGINS?.split(',') || ['*'];

      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
      'Origin',
      'Access-Control-Request-Method',
      'Access-Control-Request-Headers',
    ],
    credentials: true,
    maxAge: 86400, // 24 hours
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Marketplace API Gateway')
    .setDescription('API Gateway for Marketplace Microservices')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 3005;
  await app.listen(port);

  console.log(`Api Gateway port: ${port}`);
  console.log(`Api Gateway swagger: http://localhost:${port}/api`);
}
await bootstrap();
