import { Global, Module } from '@nestjs/common';
import { Redis } from 'ioredis';

// A "token" is just a name we use to ask NestJS for the Redis connection.
export const REDIS = 'REDIS';

@Global()
@Module({
  providers: [
    {
      provide: REDIS,
      useFactory: () => new Redis(process.env.REDIS_URL ?? 'redis://localhost:6380'),
    },
  ],
  exports: [REDIS],
})
export class RedisModule {}
