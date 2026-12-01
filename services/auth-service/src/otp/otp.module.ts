import { Module } from '@nestjs/common';
import { SmsService } from '../sms/sms.service.js';
import { OtpController } from './otp.controller.js';
import { OtpService } from './otp.service.js';

@Module({
  controllers: [OtpController],
  providers: [OtpService, SmsService],
})
export class OtpModule {}
