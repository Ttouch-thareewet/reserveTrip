import type { BookingService } from '../../../../packages/shared/src';
export function createApiService(baseUrl: string): BookingService {
  async function request<T>(path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) throw new Error('ไม่สามารถทำรายการได้ กรุณาลองใหม่');
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }
  return {
    getContent: () => request('/v1/content'),
    getPromotions: () => request('/v1/promotions'),
    getBoats: () => request('/v1/boats'),
    getBoat: (id) => request(`/v1/boats/${encodeURIComponent(id)}`),
    getSailings: (id, date) =>
      request(`/v1/boats/${encodeURIComponent(id)}/sailings?date=${encodeURIComponent(date)}`),
    createBooking: (body) => request('/v1/bookings', body),
    getBooking: (id) => request(`/v1/bookings/${encodeURIComponent(id)}`),
    findBooking: (reference, email) => request('/v1/bookings/lookup', { reference, email }),
    payBooking: async () => {
      throw new Error('ต้องเชื่อมต่อ Payment Gateway และยืนยันสถานะผ่าน Backend ก่อนเปิดใช้งานจริง');
    },
    cancelHold: (id) => request(`/v1/bookings/${encodeURIComponent(id)}/cancel-hold`, {}),
  };
}
