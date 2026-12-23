import { addDays, format, isValid, parseISO } from 'date-fns';
import type {
  Booking,
  BookingRequest,
  BookingService,
  Sailing,
} from '../../../../packages/shared/src';
import {
  boats,
  packages,
  schedules,
  siteContent,
  promotions,
  priceOverrides,
} from '../data/catalog';
import { passengerTotal, quotePrice } from './pricing';
const KEY = 'yourboat.mock-bookings.v1';
const pause = () => new Promise((resolve) => setTimeout(resolve, 180));
const today = () => format(new Date(), 'yyyy-MM-dd');
const maxDate = () => format(addDays(new Date(), siteContent.bookingHorizonDays), 'yyyy-MM-dd');
function read(): Booking[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]') as Booking[];
  } catch {
    return [];
  }
}
function save(records: Booking[]) {
  localStorage.setItem(KEY, JSON.stringify(records));
}
function expire(records: Booking[]) {
  return records.map((b) =>
    b.status === 'held' && Date.parse(b.holdExpiresAt) <= Date.now()
      ? { ...b, status: 'cancelled' as const, paymentStatus: 'expired' as const }
      : b,
  );
}
const catalog = () =>
  boats
    .filter((b) => b.active)
    .map((b) => ({
      ...b,
      startingPrice: Math.min(
        ...packages.filter((p) => p.boatId === b.id && p.active).map((p) => p.adultPrice),
      ),
      departureTimes: schedules.filter((s) => s.boatId === b.id).map((s) => s.departure),
    }));
// Deterministic fixtures exercise available / limited / sold-out states on the same date.
export function buildSailings(boatId: string, date: string, records: Booking[] = []): Sailing[] {
  const parsed = parseISO(date);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !isValid(parsed) ||
    format(parsed, 'yyyy-MM-dd') !== date ||
    date < today() ||
    date > maxDate()
  )
    return [];
  if (!boats.some((b) => b.id === boatId && b.active)) return [];
  return schedules
    .filter((s) => s.boatId === boatId)
    .map((s) => {
      const pkg = packages.find((p) => p.id === s.packageId && p.active)!;
      const override = priceOverrides.find((o) => o.scheduleId === s.id && o.date === date);
      const id = `${s.id}@${date}`;
      const seed = [...id].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const capacity = override?.capacity ?? s.capacity;
      const fixtureBooked =
        seed % 9 === 0 ? capacity : seed % 5 === 0 ? capacity - 6 : Math.floor(capacity * 0.56);
      const bookings = records.filter(
        (b) =>
          b.request.sailingId === id &&
          (b.status === 'confirmed' ||
            (b.status === 'held' && Date.parse(b.holdExpiresAt) > Date.now())),
      );
      const occupied = bookings.reduce((sum, b) => sum + passengerTotal(b.request.passengers), 0);
      const availableSeats = Math.max(0, capacity - fixtureBooked - occupied);
      const weekend = [0, 6].includes(parsed.getDay()) ? 100 : 0;
      const passed =
        date === today() && new Date(`${date}T${s.departure}:00`).getTime() <= Date.now();
      const closed = override?.closed || !s.weekdays.includes(parsed.getDay()) || passed;
      return {
        id,
        boatId,
        scheduleId: s.id,
        packageId: pkg.id,
        date,
        label: s.label,
        departure: s.departure,
        arrival: s.arrival,
        capacity,
        availableSeats: closed ? 0 : availableSeats,
        adultPrice: override?.adultPrice ?? pkg.adultPrice + weekend,
        childPrice: override?.childPrice ?? pkg.childPrice + weekend,
        infantPrice: override?.infantPrice ?? pkg.infantPrice,
        cakeEnabled: pkg.cakeEnabled,
        cakePrice: pkg.cakePrice,
        status: closed
          ? 'closed'
          : availableSeats === 0
            ? 'sold_out'
            : availableSeats <= 10
              ? 'limited'
              : 'available',
      };
    });
}
function getRecord(id: string) {
  const records = expire(read());
  save(records);
  const booking = records.find((b) => b.id === id);
  if (!booking) throw new Error('ไม่พบรายการจองในเบราว์เซอร์นี้');
  return { booking, records };
}
export const mockService: BookingService = {
  async getContent() {
    await pause();
    return structuredClone(siteContent);
  },
  async getPromotions() {
    await pause();
    return promotions.filter((p) => p.active && p.startsOn <= today() && p.endsOn >= today());
  },
  async getBoats() {
    await pause();
    return catalog();
  },
  async getBoat(id) {
    await pause();
    const boat = catalog().find((b) => b.id === id);
    if (!boat) throw new Error('ไม่พบเรือลำนี้ หรือเรือปิดให้บริการ');
    return boat;
  },
  async getSailings(boatId, date) {
    await pause();
    return buildSailings(boatId, date, expire(read()));
  },
  async createBooking(request: BookingRequest) {
    await pause();
    const contact = request.contact;
    if (
      !contact.firstName.trim() ||
      !contact.lastName.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) ||
      !/^\+?[0-9\s-]{9,16}$/.test(contact.phone)
    )
      throw new Error('กรุณากรอกข้อมูลผู้จองให้ครบและถูกต้อง');
    const split = request.sailingId.lastIndexOf('@');
    const scheduleId = request.sailingId.slice(0, split);
    const date = request.sailingId.slice(split + 1);
    const schedule = schedules.find((s) => s.id === scheduleId);
    if (!schedule) throw new Error('ไม่พบรอบเดินทาง');
    const records = expire(read());
    const sailing = buildSailings(schedule.boatId, date, records).find(
      (s) => s.id === request.sailingId,
    );
    if (!sailing || sailing.status === 'closed' || sailing.status === 'sold_out')
      throw new Error('รอบนี้ไม่เปิดให้จอง กรุณาเลือกรอบใหม่');
    const quote = quotePrice(sailing, request.passengers, request.cakeCount);
    if (passengerTotal(request.passengers) > sailing.availableSeats)
      throw new Error('จำนวนที่นั่งไม่เพียงพอ กรุณาลดผู้โดยสารหรือเลือกรอบใหม่');
    const id = crypto.randomUUID();
    const booking: Booking = {
      id,
      reference: `YB-${format(new Date(), 'yyMMdd')}-${id.slice(0, 8).toUpperCase()}`,
      request: structuredClone(request),
      boat: structuredClone(boats.find((b) => b.id === schedule.boatId)!),
      sailing,
      quote,
      paymentStatus: 'pending',
      status: 'held',
      createdAt: new Date().toISOString(),
      holdExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    };
    save([...records, booking]);
    return booking;
  },
  async getBooking(id) {
    await pause();
    return getRecord(id).booking;
  },
  async findBooking(reference, email) {
    await pause();
    const records = expire(read());
    save(records);
    const booking = records.find(
      (b) =>
        b.reference === reference.trim().toUpperCase() &&
        b.request.contact.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!booking)
      throw new Error(
        'ไม่พบรายการจอง กรุณาตรวจสอบหมายเลขและอีเมล การจองสาธิตจะอยู่ในเบราว์เซอร์ที่ใช้จองเท่านั้น',
      );
    return booking;
  },
  async payBooking(id, method, result) {
    await pause();
    const { booking, records } = getRecord(id);
    if (booking.status === 'confirmed') return booking;
    if (booking.status !== 'held') throw new Error('หมดเวลาสำรองที่นั่งแล้ว กรุณาจองใหม่');
    const updated: Booking = {
      ...booking,
      paymentStatus: result,
      paymentMethod: method,
      status: result === 'success' ? 'confirmed' : 'held',
    };
    save(records.map((b) => (b.id === id ? updated : b)));
    return updated;
  },
  async cancelHold(id) {
    await pause();
    const { booking, records } = getRecord(id);
    if (booking.status === 'confirmed')
      throw new Error('รายการนี้ยืนยันแล้ว กรุณาติดต่อผู้ให้บริการเพื่อเปลี่ยนแปลง');
    save(records.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)));
  },
};
