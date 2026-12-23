import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addDays, format } from 'date-fns';
import { createFixtures } from '../data/fixtures';
import { adminService, ADMIN_STORAGE_KEY, normalizeBookings } from './admin-service';
import { inventory, isUnpaid, kitchenRows, selectSnapshot, totals, pax } from './reporting';
import { toCsv } from '../lib/csv';
const date = format(addDays(new Date(), 1), 'yyyy-MM-dd');
let storage: Map<string, string>;
beforeEach(() => {
  storage = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
});
describe('admin reports', () => {
  it('reconciles capacity with paid, active holds and vacant seats, counting infants', () => {
    const day = createFixtures(date);
    for (const sailing of day.sailings.filter((s) => !s.closed)) {
      const stock = inventory(sailing, day.bookings);
      expect(stock.confirmed + stock.held + stock.remaining).toBe(sailing.capacity);
      expect(stock.confirmed).toBe(
        day.bookings
          .filter((b) => b.sailingId === sailing.id && b.paymentStatus === 'paid')
          .reduce((a, b) => a + pax(b), 0),
      );
    }
    expect(day.sailings.some((s) => inventory(s, day.bookings).full)).toBe(true);
  });
  it('excludes expired/cancelled records from debt and food preparation', () => {
    const day = createFixtures(date);
    const summary = totals(day);
    expect(summary.unpaidAmount).toBe(
      day.bookings.filter(isUnpaid).reduce((a, b) => a + b.amount, 0),
    );
    expect(summary.cakes).toBe(
      day.bookings.filter((b) => b.paymentStatus === 'paid').reduce((a, b) => a + b.cakeCount, 0),
    );
    expect(summary.cakes).toBe(kitchenRows(day).reduce((a, g) => a + g.cakes, 0));
    expect(
      kitchenRows(day)
        .flatMap((g) => g.bookings)
        .every((b) => b.paymentStatus === 'paid'),
    ).toBe(true);
  });
  it('applies date, boat and sailing scope consistently', () => {
    const day = createFixtures(date);
    const s = day.sailings[0];
    const subset = selectSnapshot(day, { date, boatId: s.boatId, sailingId: s.id });
    expect(subset.sailings).toHaveLength(1);
    expect(subset.bookings.every((b) => b.sailingId === s.id)).toBe(true);
    expect(
      selectSnapshot(day, { date: '2000-01-01', boatId: 'all', sailingId: 'all' }).bookings,
    ).toEqual([]);
  });
  it('expires failed and pending holds and restores their seats', () => {
    const day = createFixtures(date);
    const s = day.sailings[0];
    const before = inventory(s, day.bookings);
    const after = normalizeBookings(day.bookings, Date.now() + 16 * 60_000);
    expect(inventory(s, after).remaining).toBe(before.remaining + before.held);
    expect(totals({ ...day, bookings: after }).unpaidAmount).toBe(0);
  });
  it('exports UTF-8 BOM, escaped multiline cells and neutralized spreadsheet formulas', () => {
    const csv = toCsv([
      ['ชื่อ', 'ข้อความ'],
      ['คุณเอ', '=SUM(1,2)'],
      ['line\nbreak', 'a"b'],
      ['test', '  +danger'],
    ]);
    expect(csv.startsWith('\ufeff')).toBe(true);
    expect(csv).toContain('"\'=SUM(1,2)"');
    expect(csv).toContain('"a""b"');
    expect(csv).toContain('"\'  +danger"');
  });
});
describe('admin mock payment and storage', () => {
  it('persists payment, reduces debt and increases kitchen cakes without consuming seats twice', async () => {
    const day = await adminService.getDay(date);
    const booking = day.bookings.find((b) => isUnpaid(b) && b.cakeCount > 0)!;
    const sailing = day.sailings.find((s) => s.id === booking.sailingId)!;
    const before = totals(day);
    await adminService.markPaid(booking.id);
    await adminService.markPaid(booking.id);
    const after = await adminService.getDay(date);
    const sum = totals(after);
    expect(sum.unpaidAmount).toBe(before.unpaidAmount - booking.amount);
    expect(sum.unpaidCount).toBe(before.unpaidCount - 1);
    expect(sum.cakes).toBe(before.cakes + booking.cakeCount);
    expect(sum.revenue).toBe(before.revenue + booking.amount);
    expect(inventory(sailing, after.bookings).remaining).toBe(
      inventory(sailing, day.bookings).remaining,
    );
    expect(storage.has(ADMIN_STORAGE_KEY)).toBe(true);
  });
  it('rejects expired payments and resets admin storage without deleting customer bookings', async () => {
    const day = await adminService.getDay(date);
    const expired = day.bookings.find((b) => b.paymentStatus === 'expired')!;
    await expect(adminService.markPaid(expired.id)).rejects.toThrow();
    storage.set('yourboat.mock-bookings.v1', 'customer data');
    await adminService.resetDemo();
    expect(storage.has(ADMIN_STORAGE_KEY)).toBe(false);
    expect(storage.get('yourboat.mock-bookings.v1')).toBe('customer data');
  });
  it('rejects invalid dates and does not silently discard damaged saved edits', async () => {
    await expect(adminService.getDay('2026-02-31')).rejects.toThrow();
    storage.set(ADMIN_STORAGE_KEY, 'broken json');
    await expect(adminService.getDay(date)).rejects.toThrow();
  });
});
