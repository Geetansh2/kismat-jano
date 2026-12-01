import { Matches } from 'class-validator';

// DTO = "Data Transfer Object": describes what the app must send us.
export class SendOtpDto {
  // 10-digit Indian mobile number starting with 6, 7, 8 or 9
  @Matches(/^[6-9]\d{9}$/, { message: 'Enter a valid 10-digit mobile number' })
  phone: string;
}
