import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { SendOtpDto } from './dto/send-otp.dto.js';
import { OtpService } from './otp.service.js';

@Controller('auth/otp')
export class OtpController {
  constructor(private readonly otpService: OtpService) {}

  // POST http://localhost:3001/auth/otp/send   body: { "phone": "9876543210" }
  @Post('send')
  @HttpCode(200)
  send(@Body() body: SendOtpDto) {
    return this.otpService.send(body.phone);
  }
}
