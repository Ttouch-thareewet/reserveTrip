import type { AdminSnapshot } from '../../../../packages/shared/src';
import { downloadCsv } from './csv';
import { sources, statuses } from './format';
import { isUnpaid, kitchenRows } from '../services/reporting';
export function exportBookings(snapshot: AdminSnapshot, date: string) {
  downloadCsv(`yourboat-bookings-${date}-demo.csv`, [
    [
      'ข้อมูลสาธิต',
      'วันที่',
      'เรือ',
      'รอบ',
      'Booking Reference',
      'ผู้จอง',
      'โทรศัพท์',
      'อีเมล',
      'ช่องทางจอง',
      'ผู้ใหญ่',
      'เด็ก',
      'ทารก',
      'เค้ก',
      'ข้อความเค้ก',
      'คำขอพิเศษ/แพ้อาหาร',
      'ยอดการจอง',
      'ยอดชำระแล้ว',
      'ยอดค้างที่เรียกเก็บได้',
      'สถานะ',
    ],
    ...snapshot.bookings.map((b) => [
      'DEMO',
      b.date,
      snapshot.boats.find((boat) => boat.id === b.boatId)?.name || b.boatId,
      snapshot.sailings.find((s) => s.id === b.sailingId)?.departure || '',
      b.reference,
      `${b.contact.firstName} ${b.contact.lastName}`,
      b.contact.phone,
      b.contact.email,
      sources[b.source],
      b.passengers.adults,
      b.passengers.children,
      b.passengers.infants,
      b.cakeCount,
      b.cakeMessage,
      b.specialRequests,
      b.amount,
      b.paymentStatus === 'paid' ? b.amount : 0,
      isUnpaid(b) ? b.amount : 0,
      statuses[b.paymentStatus],
    ]),
  ]);
}
export function exportKitchen(snapshot: AdminSnapshot, date: string) {
  const rows: (string | number)[][] = [
    [
      'ข้อมูลสาธิต — เฉพาะชำระแล้ว',
      'วันที่',
      'เรือ',
      'รอบ',
      'ประเภทแถว',
      'Booking Reference',
      'ผู้จอง',
      'ผู้ใหญ่',
      'เด็ก',
      'ทารก',
      'เค้กต้องเตรียม',
      'ข้อความเค้ก',
      'แพ้อาหาร/คำขอพิเศษ',
    ],
  ];
  for (const group of kitchenRows(snapshot)) {
    rows.push([
      'DEMO',
      date,
      group.boat.name,
      group.sailing.departure,
      'สรุปรอบ',
      '',
      '',
      group.adults,
      group.children,
      group.infants,
      group.cakes,
      '',
      '',
    ]);
    for (const b of group.bookings)
      rows.push([
        'DEMO',
        date,
        group.boat.name,
        group.sailing.departure,
        'รายละเอียดผู้จอง (ห้ามบวกรวมกับแถวสรุป)',
        b.reference,
        `${b.contact.firstName} ${b.contact.lastName}`,
        b.passengers.adults,
        b.passengers.children,
        b.passengers.infants,
        b.cakeCount,
        b.cakeMessage,
        b.specialRequests,
      ]);
  }
  downloadCsv(`yourboat-kitchen-${date}-demo.csv`, rows);
}
