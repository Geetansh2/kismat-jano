import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service.js';

@Controller()
export class AppController {
  // NestJS gives us PrismaService automatically ("dependency injection")
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  async health() {
    await this.prisma.$queryRaw`SELECT 1`;          // can we reach the database?
    const users = await this.prisma.user.count();   // how many users exist?
    return { service: 'auth-service', status: 'ok', database: 'ok', users };
  }
}