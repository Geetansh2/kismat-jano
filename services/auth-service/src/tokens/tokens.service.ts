import { Injectable, UnauthorizedException } from '@nestjs/common';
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

  // Make a new pair of tokens for a user (used after OTP login and after refresh)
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
        tokenHash: this.hash(refreshToken), // store only the hash
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken };
  }

  // Swap an old refresh token for a brand-new pair ("rotation")
  async refresh(refreshToken: string) {
    const saved = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: this.hash(refreshToken) },
      include: { user: true },
    });

    // 1. Never heard of it
    if (!saved) throw new UnauthorizedException('Please log in again.');

    // 2. Already used or logged out. If someone uses an OLD token again, it may have been
    //    stolen, so we log that user out on every device to be safe.
    if (saved.revokedAt) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: saved.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Please log in again.');
    }

    // 3. Older than 30 days
    if (saved.expiresAt < new Date()) throw new UnauthorizedException('Please log in again.');

    // 4. All good: cancel the old one and hand out a new pair
    await this.prisma.refreshToken.update({ where: { id: saved.id }, data: { revokedAt: new Date() } });
    return this.issue(saved.user);
  }

  // Logout: cancel this device's refresh token
  async revoke(refreshToken: string) {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: this.hash(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }

  private hash(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}
