import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addDays, format } from 'date-fns';
import { mockService, buildSailings } from './mock-service';
import { passengerTotal, quotePrice } from './pricing';
import { boats, priceOverrides } from '../data/catalog';
import type { BookingRequest, Sailing } from '../../../../packages/shared/src';
let storage: Map<string, string>;
beforeEach(() => {
  storage = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
});
const date = () => format(addDays(new Date(), 1), 'yyyy-MM-dd');
function available(): Sailing {
  return boats
    .flatMap((b) => buildSailings(b.id, date()))
    .find((s) => s.availableSeats > 10 && s.cakeEnabled)!;
}
function request(sailing = available()): BookingRequest {
  return {
    sailingId: sailing.id,
    contact: {
      firstName: 'Test',
      lastName: 'Guest',
      email: 'guest@example.com',
      phone: '0812345678',
    },
    passengers: { adults: 2, children: 1, infants: 1 },
    cakeCount: 1,
    cakeMessage: 'Happy Birthday',
    specialRequests: 'Nut allergy',
  };
}
describe('pricing and dated inventory', () => {
  it('calculates adult, child, infant, cake and total independently', () => {
    const s = available();
    const q = quotePrice(s, { adults: 2, children: 1, infants: 1 }, 2);
    expect(q.total).toBe(s.adultPrice * 2 + s.childPrice + s.infantPrice + s.cakePrice * 2);
    expect(passengerTotal({ adults: 2, children: 1, infants: 1 })).toBe(4);
  });
  it('rejects invalid counts and cakes above total passengers', () => {
    expect(() => quotePrice(available(), { adults: 1, children: 0, infants: 0 }, 2)).toThrow();
    expect(() => quotePrice(available(), { adults: 0, children: 1, infants: 0 }, 0)).toThrow();
    expect(() => quotePrice(available(), { adults: 1.5, children: 0, infants: 0 }, 0)).toThrow();
  });
  it('applies a date / schedule price and capacity override', () => {
    const o = priceOverrides[0];
    const s = buildSailings('boat-princess', o.date).find((s) => s.scheduleId === o.scheduleId)!;
    expect(s.adultPrice).toBe(o.adultPrice);
    expect(s.capacity).toBe(o.capacity);
    const closed = priceOverrides[1];
    expect(
      buildSailings('boat-white-orchid', closed.date).find(
        (s) => s.scheduleId === closed.scheduleId,
      )?.status,
    ).toBe('closed');
  });
  it('rejects invalid, past and out-of-horizon dates', () => {
    expect(buildSailings('boat-princess', '2020-01-01')).toEqual([]);
    expect(buildSailings('boat-princess', '2027-02-31')).toEqual([]);
    expect(buildSailings('boat-princess', format(addDays(new Date(), 91), 'yyyy-MM-dd'))).toEqual(
      [],
    );
  });
});
describe('mock booking lifecycle', () => {
  it('holds every passenger seat, supports failed/pending retry, confirms idempotently and looks up', async () => {
    const s = available();
    const b = await mockService.createBooking(request(s));
    expect(b.status).toBe('held');
    expect(b.paymentStatus).toBe('pending');
    expect(
      (await mockService.getSailings(s.boatId, s.date)).find((x) => x.id === s.id)?.availableSeats,
    ).toBe(s.availableSeats - 4);
    expect((await mockService.payBooking(b.id, 'promptpay', 'failed')).status).toBe('held');
    expect((await mockService.payBooking(b.id, 'card', 'pending')).paymentStatus).toBe('pending');
    const confirmed = await mockService.payBooking(b.id, 'card', 'success');
    expect(confirmed.status).toBe('confirmed');
    expect(confirmed.request.specialRequests).toBe('Nut allergy');
    expect((await mockService.payBooking(b.id, 'card', 'success')).quote).toEqual(confirmed.quote);
    expect(
      (await mockService.getSailings(s.boatId, s.date)).find((x) => x.id === s.id)?.availableSeats,
    ).toBe(s.availableSeats - 4);
    expect((await mockService.findBooking(b.reference.toLowerCase(), 'guest@example.com')).id).toBe(
      b.id,
    );
    await expect(mockService.cancelHold(b.id)).rejects.toThrow();
    await expect(mockService.findBooking(b.reference, 'wrong@example.com')).rejects.toThrow();
  });
  it('releases inventory when a hold is cancelled', async () => {
    const s = available();
    const b = await mockService.createBooking(request(s));
    await mockService.cancelHold(b.id);
    expect(
      (await mockService.getSailings(s.boatId, s.date)).find((x) => x.id === s.id)?.availableSeats,
    ).toBe(s.availableSeats);
    await expect(mockService.payBooking(b.id, 'promptpay', 'success')).rejects.toThrow();
  });
  it('expires a hold, restores inventory and refuses late payment', async () => {
    const s = available();
    const b = await mockService.createBooking(request(s));
    const saved = JSON.parse(storage.get('yourboat.mock-bookings.v1')!);
    saved[0].holdExpiresAt = new Date(Date.now() - 1000).toISOString();
    storage.set('yourboat.mock-bookings.v1', JSON.stringify(saved));
    expect((await mockService.getBooking(b.id)).paymentStatus).toBe('expired');
    expect(
      (await mockService.getSailings(s.boatId, s.date)).find((x) => x.id === s.id)?.availableSeats,
    ).toBe(s.availableSeats);
    await expect(mockService.payBooking(b.id, 'promptpay', 'success')).rejects.toThrow();
  });
  it('rechecks capacity at reservation time and prevents overselling in sequential demo requests', async () => {
    const s = available();
    const r = request(s);
    r.passengers = { adults: s.availableSeats, children: 0, infants: 0 };
    r.cakeCount = 0;
    await mockService.createBooking(r);
    await expect(mockService.createBooking(request(s))).rejects.toThrow();
    expect(
      (await mockService.getSailings(s.boatId, s.date)).find((x) => x.id === s.id)?.availableSeats,
    ).toBe(0);
  });
});
