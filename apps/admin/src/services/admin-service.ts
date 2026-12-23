import { format, isValid, parseISO } from 'date-fns';
import type { AdminBooking, AdminService, AdminSnapshot } from '../../../../packages/shared/src';
import { createFixtures } from '../data/fixtures';
export const ADMIN_STORAGE_KEY = 'yourboat.admin-demo.v1';
interface StorageState {
  version: 1;
  days: Record<string, AdminSnapshot>;
}
const pause = () => new Promise((resolve) => setTimeout(resolve, 140));
function load(): StorageState {
  const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
  if (!raw) return { version: 1, days: {} };
  try {
    const state = JSON.parse(raw) as StorageState;
    if (state.version === 1 && state.days) return state;
  } catch {
    /* Surface damaged storage rather than silently losing demo edits. */
  }
  throw new Error('ข้อมูลเดโมในเบราว์เซอร์ไม่สมบูรณ์ กรุณากดรีเซ็ตข้อมูลสาธิต');
}
function save(state: StorageState) {
  localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(state));
}
export function normalizeBookings(bookings: AdminBooking[], now = Date.now()) {
  return bookings.map((b) =>
    (b.paymentStatus === 'pending' || b.paymentStatus === 'failed') &&
    b.holdExpiresAt &&
    Date.parse(b.holdExpiresAt) <= now
      ? { ...b, paymentStatus: 'expired' as const }
      : b,
  );
}
export const adminService: AdminService = {
  async getDay(date) {
    await pause();
    const parsed = parseISO(date);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !isValid(parsed) ||
      format(parsed, 'yyyy-MM-dd') !== date
    )
      throw new Error('กรุณาเลือกวันที่ให้ถูกต้อง');
    const state = load();
    state.days[date] ??= createFixtures(date);
    state.days[date].bookings = normalizeBookings(state.days[date].bookings);
    save(state);
    return structuredClone(state.days[date]);
  },
  async markPaid(id) {
    await pause();
    const state = load();
    const day = Object.values(state.days).find((day) => day.bookings.some((b) => b.id === id));
    if (!day) throw new Error('ไม่พบรายการจอง');
    day.bookings = normalizeBookings(day.bookings);
    const booking = day.bookings.find((b) => b.id === id)!;
    if (booking.paymentStatus === 'paid') return;
    if (!['pending', 'failed'].includes(booking.paymentStatus)) {
      save(state);
      throw new Error('รายการหมดเวลาหรือยกเลิกแล้ว ไม่สามารถบันทึกชำระได้');
    }
    booking.paymentStatus = 'paid';
    booking.paidAt = new Date().toISOString();
    booking.holdExpiresAt = null;
    save(state);
  },
  async resetDemo() {
    await pause();
    localStorage.removeItem(ADMIN_STORAGE_KEY);
  },
};
