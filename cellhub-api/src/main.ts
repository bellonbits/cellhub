import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import fastifyCookie from '@fastify/cookie';
import fastifyHelmet from '@fastify/helmet';
import fastifyCors from '@fastify/cors';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  // 1. Initialize Fastify adapter with request ID tracking
  const fastifyAdapter = new FastifyAdapter({
    logger: false,
    trustProxy: true,
  });

  const app = await NestFactory.create<NestFastifyApplication>(AppModule, fastifyAdapter, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('port') || 3000;
  const nodeEnv = configService.get<string>('nodeEnv') || 'development';
  const frontendUrl = configService.get<string>('security.frontendUrl') || 'http://localhost:5173';
  const sessionSecret = configService.get<string>('security.sessionSecret');

  // 2. Register Fastify Security Plugins
  await app.register(fastifyCookie as any, {
    secret: sessionSecret,
    parseOptions: {},
  });

  await app.register(fastifyHelmet as any, {
    contentSecurityPolicy: nodeEnv === 'production',
    crossOriginEmbedderPolicy: false,
  });

  // Strict CORS: Explicit origin allowlist, credentials enabled. NO wildcards.
  await app.register(fastifyCors as any, {
    origin: [frontendUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-csrf-token', 'x-request-id'],
  });

  // 3. API Versioning Prefix
  app.setGlobalPrefix('api/v1');

  // 4. Global Input Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // 5. OpenAPI / Swagger Documentation (active in development/staging)
  if (nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('CELLHUB Platform API')
      .setDescription(
        'Production backend API for CELLHUB Christian Youth Social & Fellowship Platform. Powers social feeds, cell groups, prayer walls, secure session management, and real-time messaging.',
      )
      .setVersion('1.0')
      .addCookieAuth('cellhub_session')
      .addTag('Authentication')
      .addTag('Sessions')
      .addTag('Users & Profiles')
      .addTag('Feed & Posts')
      .addTag('Prayer Wall & Prayer Partners')
      .addTag('Communities')
      .addTag('Cells (Youth Small Groups)')
      .addTag('Messaging & Direct Fellowship')
      .addTag('Fellowship Events & Gatherings')
      .addTag('Spiritual Growth & Devotionals')
      .addTag('Notifications')
      .addTag('Media Management')
      .addTag('Search & Discovery')
      .addTag('Moderation, Safety & Audit')
      .addTag('Health')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
    logger.log(`OpenAPI documentation initialized at /api/docs`);
  }

  // 6. Graceful Shutdown
  app.enableShutdownHooks();

  await app.listen(port, '0.0.0.0');
  logger.log(`🚀 CELLHUB API server running on http://0.0.0.0:${port}/api/v1`);
  logger.log(`🛡️  Environment: ${nodeEnv}`);
}

bootstrap().catch((err) => {
  console.error('Fatal startup error in bootstrap():', err);
  process.exit(1);
});
