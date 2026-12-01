import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  async sendOtp(phone: string, code: string): Promise<void> {
    if (process.env.OTP_DEV_MODE === 'true') {
      // Development: no real SMS. We only print it (never do this in production!).
      this.logger.warn(`[DEV] OTP for ${phone} is ${code}`);
      return;
    }
    // Real SMS provider (MSG91 / Twilio) comes in step 1.11.
    throw new Error('Real SMS sending is not set up yet');
  }
}
