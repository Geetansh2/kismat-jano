import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  // Check every request body against its DTO rules; reject unknown fields
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));

  // auth-service lives on port 3001 (see plan section 6)
  const port = process.env.PORT ?? 3001;
  await app.listen(port);

  console.log(`auth-service running on http://localhost:${port}`);
}
await bootstrap();