import { post } from './client';

export type User = { id: string; phone: string };

export type LoginResult = {
  accessToken: string;
  refreshToken: string;
  isNewUser: boolean;
  user: User;
};

export function sendOtp(phone: string) {
  return post<{ resendAfterSeconds: number }>('/auth/otp/send', { phone });
}

export function verifyOtp(phone: string, code: string) {
  return post<LoginResult>('/auth/otp/verify', { phone, code });
}
