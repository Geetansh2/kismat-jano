import { BadRequestException, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { Redis } from 'ioredis';
import { PrismaService } from '../prisma/prisma.service.js';
import { REDIS } from '../redis/redis.module.js';
import { SmsService } from '../sms/sms.service.js';
import { TokensService } from '../tokens/tokens.service.js';

const OTP_TTL_SECONDS = 5 * 60; // code is valid for 5 minutes
const RESEND_AFTER_SECONDS = 30; // wait 30s before asking again
const MAX_SENDS = 3; // max 3 codes...
const SEND_WINDOW_SECONDS = 10 * 60; // ...per 10 minutes
const MAX_WRONG_TRIES = 5; // after 5 wrong codes...
const BLOCK_SECONDS = 15 * 60; // ...block for 15 minutes

@Injectable()
export class OtpService {
  constructor(
    @Inject(REDIS) private readonly redis: Redis,
    private readonly sms: SmsService,
    private readonly prisma: PrismaService,
    private readonly tokens: TokensService,
  ) {}

  async send(phone: string) {
    const fullPhone = `+91${phone}`;

    // 1. Too soon since the last code?
    const waitSeconds = await this.redis.ttl(`otp:cooldown:${fullPhone}`);
    if (waitSeconds > 0) {
      throw new HttpException(
        { message: `Please wait ${waitSeconds}s before asking again`, retryAfterSeconds: waitSeconds },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 2. Too many codes in the last 10 minutes?
    const sends = await this.redis.incr(`otp:sends:${fullPhone}`);
    if (sends === 1) await this.redis.expire(`otp:sends:${fullPhone}`, SEND_WINDOW_SECONDS);
    if (sends > MAX_SENDS) {
      throw new HttpException(
        { message: 'Too many codes requested. Try again in 10 minutes.' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 3. Make the code (always 123456 in dev mode)
    const code =
      process.env.OTP_DEV_MODE === 'true' ? '123456' : randomInt(0, 1_000_000).toString().padStart(6, '0');

    // 4. Save only a HASH of the code, never the code itself
    await this.redis.set(`otp:code:${fullPhone}`, this.hash(fullPhone, code), 'EX', OTP_TTL_SECONDS);
    await this.redis.set(`otp:cooldown:${fullPhone}`, '1', 'EX', RESEND_AFTER_SECONDS);

    // 5. Send it
    await this.sms.sendOtp(fullPhone, code);

    return { resendAfterSeconds: RESEND_AFTER_SECONDS };
  }

  async verify(phone: string, code: string) {
    const fullPhone = `+91${phone}`;

    // 1. Blocked because of too many wrong codes?
    const blockedFor = await this.redis.ttl(`otp:blocked:${fullPhone}`);
    if (blockedFor > 0) {
      throw new HttpException(
        { message: `Too many wrong codes. Try again in ${Math.ceil(blockedFor / 60)} minutes.` },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 2. Is there a code waiting for this number? (missing = never sent, or older than 5 min)
    const savedHash = await this.redis.get(`otp:code:${fullPhone}`);
    if (!savedHash) {
      throw new BadRequestException('Code expired. Please ask for a new one.');
    }

    // 3. Compare fingerprints. timingSafeEqual takes the same time whether it matches or not,
    //    so attackers can't guess the code by measuring how fast we answer.
    const isCorrect = timingSafeEqual(Buffer.from(savedHash), Buffer.from(this.hash(fullPhone, code)));
    if (!isCorrect) {
      const wrong = await this.redis.incr(`otp:wrong:${fullPhone}`);
      if (wrong === 1) await this.redis.expire(`otp:wrong:${fullPhone}`, OTP_TTL_SECONDS);
      if (wrong >= MAX_WRONG_TRIES) {
        await this.redis.set(`otp:blocked:${fullPhone}`, '1', 'EX', BLOCK_SECONDS);
        await this.redis.del(`otp:code:${fullPhone}`, `otp:wrong:${fullPhone}`);
        throw new HttpException(
          { message: 'Too many wrong codes. Try again in 15 minutes.' },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      throw new BadRequestException(`Wrong code. ${MAX_WRONG_TRIES - wrong} tries left.`);
    }

    // 4. Correct! A code works only once, so delete it.
    await this.redis.del(`otp:code:${fullPhone}`, `otp:wrong:${fullPhone}`);

    // 5. Find the user, or create them if this is their first login
    const existing = await this.prisma.user.findUnique({ where: { phone: fullPhone } });
    const user = existing
      ? await this.prisma.user.update({ where: { id: existing.id }, data: { lastLoginAt: new Date() } })
      : await this.prisma.user.create({ data: { phone: fullPhone, lastLoginAt: new Date() } });

    // 6. Hand out the login tokens
    const tokens = await this.tokens.issue(user);
    return { ...tokens, isNewUser: !existing, user: { id: user.id, phone: user.phone } };
  }

  // A hash is a one-way "fingerprint": easy to check, impossible to turn back into the code.
  hash(phone: string, code: string): string {
    return createHmac('sha256', process.env.OTP_SECRET ?? '').update(`${phone}:${code}`).digest('hex');
  }
}