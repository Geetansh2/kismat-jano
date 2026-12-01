import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { createHmac, randomInt } from 'node:crypto';
import { Redis } from 'ioredis';
import { REDIS } from '../redis/redis.module.js';
import { SmsService } from '../sms/sms.service.js';

const OTP_TTL_SECONDS = 5 * 60; // code is valid for 5 minutes
const RESEND_AFTER_SECONDS = 30; // wait 30s before asking again
const MAX_SENDS = 3; // max 3 codes...
const SEND_WINDOW_SECONDS = 10 * 60; // ...per 10 minutes

@Injectable()
export class OtpService {
  constructor(
    @Inject(REDIS) private readonly redis: Redis,
    private readonly sms: SmsService,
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

  // A hash is a one-way "fingerprint": easy to check, impossible to turn back into the code.
  hash(phone: string, code: string): string {
    return createHmac('sha256', process.env.OTP_SECRET ?? '').update(`${phone}:${code}`).digest('hex');
  }
}
