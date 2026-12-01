import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';

const ACCESS_TOKEN_LIFETIME = '15m'; // short: if stolen, it stops working soon
const REFRESH_TOKEN_DAYS = 30; // long: keeps the user logged in

@Injectable()
export class TokensService {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async issue(user: { id: string; phone: string }) {
    // Access token: a signed "pass" (JWT) the app sends with every request
    const accessToken = await this.jwt.signAsync(
      { sub: user.id, phone: user.phone },
      { secret: process.env.JWT_SECRET, expiresIn: ACCESS_TOKEN_LIFETIME },
    );

    // Refresh token: a long random string, used only to get a new access token
    const refreshToken = randomBytes(48).toString('base64url');
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: createHash('sha256').update(refreshToken).digest('hex'), // store only the hash
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken };
  }
}
