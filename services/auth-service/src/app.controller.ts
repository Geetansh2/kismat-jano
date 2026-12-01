import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  // GET http://localhost:3001/health
  // Every service gets a /health URL so we can check it is alive.
  @Get('health')
  health() {
    return { service: 'auth-service', status: 'ok' };
  }
}