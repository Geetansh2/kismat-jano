import Constants from 'expo-constants';

// Where is our backend?
// 1. If EXPO_PUBLIC_API_URL is set in apps/mobile/.env, use that.
// 2. Otherwise use the same computer that runs "npx expo start" (your Mac), port 3001.
//    Expo tells the phone that computer's Wi-Fi address in hostUri, e.g. "192.168.1.5:8081".
function findApiUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
  return `http://${host}:3001`;
}

export const API_URL = findApiUrl();

// An error with a message we can show to the user
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

// Send a POST request with a JSON body and get JSON back
export async function post<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(`Can't reach the server at ${API_URL}. Is auth-service running?`, 0);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // NestJS sends errors as { message: "text" } or { message: ["text", ...] }
    const message = Array.isArray(data.message) ? data.message[0] : data.message;
    throw new ApiError(message ?? 'Something went wrong', response.status, data);
  }
  return data as T;
}
