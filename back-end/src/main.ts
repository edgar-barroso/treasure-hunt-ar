import { ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost, NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { env } from './env';
import { AllExceptionsFilter } from './presentation/handler/all-exceptions-filter';
import { AuthGuard } from './presentation/auth/auth.guard';
import { JwtService } from '@nestjs/jwt';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { SanitizerInterceptor } from './presentation/globals/sanitizer.interceptor';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Security: Helmet - proteção de headers HTTP
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // unsafe-eval necessário para Swagger
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
      crossOriginEmbedderPolicy: false, // Permitir embedamento de recursos
    }),
  );

  // Compression middleware (gzip/brotli)
  app.use(compression());

  app.enableCors();

  const { httpAdapter } = app.get(HttpAdapterHost);
  const reflector = app.get(Reflector);
  app.useGlobalGuards(new AuthGuard(app.get(JwtService), reflector));
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));
  app.useGlobalInterceptors(new SanitizerInterceptor());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false, // Permite parâmetros extras para melhor compatibilidade com testes de carga
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  const config = new DocumentBuilder()
    .setTitle('Treasure Hunt AR API')
    .setVersion('1.0')
    .addTag(
      'Usuários',
      'Gerenciamento de usuários, autenticação e recuperação de senha',
    )
    .addTag('Itens', 'Gerenciamento de itens do tesouro e busca geoespacial')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Entre com o token JWT',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(env.PORT, '0.0.0.0');
  console.log('Server is running🚀!');
  console.log(
    `Swagger documentation available at: http://localhost:${env.PORT}/api/docs`,
  );
}
bootstrap();
