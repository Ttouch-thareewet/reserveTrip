import { mockService } from './mock-service';
import { createApiService } from './api-service';
// The API adapter is a contract scaffold. Do not enable until backend contracts are verified.
const env = (import.meta as ImportMeta & { env: Record<string, string> }).env;
export const bookingService =
  env.VITE_DATA_SOURCE === 'api' ? createApiService(env.VITE_API_BASE_URL || '/api') : mockService;
