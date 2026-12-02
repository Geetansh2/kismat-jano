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

export type TokenPair = { accessToken: string; refreshToken: string };

// Swap the refresh token for a fresh pair (the old one stops working)
export function refreshTokens(refreshToken: string) {
  return post<TokenPair>('/auth/refresh', { refreshToken });
}

// Tell the server to cancel this device's refresh token
export function logout(refreshToken: string) {
  return post<{ ok: boolean }>('/auth/logout', { refreshToken });
}
