import { Matches } from 'class-validator';

export class VerifyOtpDto {
  @Matches(/^[6-9]\d{9}$/, { message: 'Enter a valid 10-digit mobile number' })
  phone: string;

  @Matches(/^\d{6}$/, { message: 'The code must be 6 digits' })
  code: string;
}
