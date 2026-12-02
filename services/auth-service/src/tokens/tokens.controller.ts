import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { TokensService } from './tokens.service.js';

@Controller('auth')
export class TokensController {
  constructor(private readonly tokens: TokensService) {}

  // POST /auth/refresh   body: { "refreshToken": "..." }  →  a new pair of tokens
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body() body: RefreshTokenDto) {
    return this.tokens.refresh(body.refreshToken);
  }

  // POST /auth/logout    body: { "refreshToken": "..." }  →  { ok: true }
  @Post('logout')
  @HttpCode(200)
  logout(@Body() body: RefreshTokenDto) {
    return this.tokens.revoke(body.refreshToken);
  }
}
