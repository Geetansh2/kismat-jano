import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function main() {
  const app = await NestFactory.create(AppModule);

  // auth-service lives on port 3001 (see plan section 6)
  const port = process.env.PORT ?? 3001;
  await app.listen(port);

  console.log(`auth-service running on http://localhost:${port}`);
}
await main();