import { format, parseISO } from 'date-fns';
import {
  boats,
  schedules,
  packages,
  priceOverrides,
} from '../../../../packages/shared/src/demo/catalog';
import type { AdminBooking, AdminSnapshot } from '../../../../packages/shared/src';
const firstNames = [
  'นลิน',
  'ธนา',
  'พิมพ์ใจ',
  'กานต์',
  'อรยา',
  'ภูริ',
  'วริน',
  'ปุณณ์',
  'มินตรา',
  'ชลิต',
  'สิริ',
  'นภัส',
];
const lastNames = ['ใจดี (สาธิต)', 'สุขสันต์ (สาธิต)', 'ยิ้มแย้ม (สาธิต)', 'แสงดาว (สาธิต)'];
export function createFixtures(date: string, now = new Date()): AdminSnapshot {
  const weekend = [0, 6].includes(parseISO(date).getDay()) ? 100 : 0;
  const sailings = schedules
    .filter((s) => boats.some((b) => b.id === s.boatId && b.active))
    .map((s) => {
      const pkg = packages.find((p) => p.id === s.packageId)!;
      const override = priceOverrides.find((p) => p.date === date && p.scheduleId === s.id);
      return {
        id: `${s.id}@${date}`,
        boatId: s.boatId,
        date,
        label: s.label,
        departure: s.departure,
        arrival: s.arrival,
        capacity: override?.capacity ?? s.capacity,
        closed: !!override?.closed || !s.weekdays.includes(parseISO(date).getDay()),
        adultPrice: override?.adultPrice ?? pkg.adultPrice + weekend,
        childPrice: override?.childPrice ?? pkg.childPrice + weekend,
        infantPrice: override?.infantPrice ?? pkg.infantPrice,
        cakePrice: pkg.cakePrice,
        cakeEnabled: pkg.cakeEnabled,
      };
    });
  const bookings: AdminBooking[] = [];
  for (const [index, s] of sailings.entries()) {
    if (s.closed) continue;
    const ratio = [0.78, 0.61, 1, 0.96, 0.55, 0.86][index % 6];
    const occupied = Math.floor(s.capacity * ratio);
    const paidSeats = occupied - 6;
    // Paid groups plus two active unpaid reservations make up the displayed inventory.
    const groups = [
      Math.floor(paidSeats * 0.31),
      Math.floor(paidSeats * 0.27),
      Math.floor(paidSeats * 0.23),
    ];
    groups.push(paidSeats - groups.reduce((a, b) => a + b, 0));
    for (let group = 0; group < 8; group++) {
      const identity = index * 8 + group;
      const status = (
        ['paid', 'paid', 'paid', 'paid', 'pending', 'failed', 'expired', 'cancelled'] as const
      )[group];
      const total = group < 4 ? groups[group] : group === 4 ? 4 : 2;
      const infants = total >= 8 && group % 3 === 0 ? 1 : 0;
      const children = total >= 5 ? 2 : group === 4 ? 1 : 0;
      const adults = total - children - infants;
      const cakeCount =
        s.cakeEnabled && (group === 4 || group % 3 !== 1) ? (group === 0 ? 2 : 1) : 0;
      const past = date < format(now, 'yyyy-MM-dd');
      const paymentStatus =
        past && (status === 'pending' || status === 'failed') ? 'expired' : status;
      const expires =
        paymentStatus === 'pending' || paymentStatus === 'failed'
          ? new Date(now.getTime() + 15 * 60_000).toISOString()
          : null;
      bookings.push({
        id: `admin-demo-${date}-${index}-${group}`,
        reference: `YB-${date.replaceAll('-', '').slice(2)}-${String(identity + 101).padStart(4, '0')}`,
        boatId: s.boatId,
        sailingId: s.id,
        date,
        contact: {
          firstName: firstNames[identity % firstNames.length],
          lastName: lastNames[Math.floor(identity / firstNames.length) % lastNames.length],
          email: `guest${identity + 1}@demo.example`,
          phone: `080${String(identity + 1).padStart(7, '0')}`,
          lineId: `demo_guest${identity + 1}`,
        },
        passengers: { adults, children, infants },
        cakeCount,
        cakeMessage: cakeCount ? `Happy Birthday ${firstNames[identity % firstNames.length]}` : '',
        specialRequests:
          group === 0 ? 'แพ้ถั่วลิสง กรุณาแยกอุปกรณ์ประกอบอาหาร' : group === 2 ? 'อาหารมังสวิรัติ 1 ท่าน' : '',
        amount:
          adults * s.adultPrice +
          children * s.childPrice +
          infants * s.infantPrice +
          cakeCount * s.cakePrice,
        paymentStatus,
        source: (['website', 'line', 'phone'] as const)[identity % 3],
        paymentMethod: (['promptpay', 'card', 'bank_transfer'] as const)[identity % 3],
        createdAt: new Date(now.getTime() - (identity + 1) * 180_000).toISOString(),
        holdExpiresAt: expires,
        paidAt:
          paymentStatus === 'paid'
            ? new Date(now.getTime() - (identity + 1) * 120_000).toISOString()
            : null,
      });
    }
  }
  return { boats: structuredClone(boats.filter((b) => b.active)), sailings, bookings };
}
