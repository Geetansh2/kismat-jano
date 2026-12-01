import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

// @Global = every part of the app can use PrismaService without importing this module again
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
