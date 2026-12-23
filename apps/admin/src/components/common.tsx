import { LoaderCircle, Ship, RefreshCw } from 'lucide-react';
import type {
  AdminBooking,
  AdminSailing,
  AdminPaymentStatus,
} from '../../../../packages/shared/src';
import { inventory } from '../services/reporting';
import { statuses } from '../lib/format';
export function StatusBadge({ status }: { status: AdminPaymentStatus }) {
  return (
    <span className={`status-badge ${status}`}>
      <i />
      {statuses[status]}
    </span>
  );
}
export function Empty({
  title = 'ยังไม่มีรายการในตัวเลือกนี้',
  detail = 'ลองเปลี่ยนวัน เรือ รอบเดินทาง หรือคำค้นหา',
}: {
  title?: string;
  detail?: string;
}) {
  return (
    <div className="empty">
      <Ship size={30} />
      <h3>{title}</h3>
      <p>{detail}</p>
    </div>
  );
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" size={26} />
      <p>กำลังเตรียมภาพรวมการเดินทาง…</p>
    </div>
  );
}
export function PageError({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div className="empty">
      <h2>ไม่สามารถโหลดข้อมูลได้</h2>
      <p role="alert">{error.message}</p>
      <button className="btn" onClick={retry}>
        <RefreshCw size={15} />
        ลองอีกครั้ง
      </button>
    </div>
  );
}
export function OccupancyBar({
  sailing,
  bookings,
}: {
  sailing: AdminSailing;
  bookings: AdminBooking[];
}) {
  const stock = inventory(sailing, bookings);
  return (
    <div
      className="occupancy-bar"
      role="img"
      aria-label={`ชำระแล้ว ${stock.confirmed} รอชำระ ${stock.held} ว่าง ${stock.remaining} จาก ${sailing.capacity} ที่นั่ง`}
    >
      <span style={{ width: `${(stock.confirmed / sailing.capacity) * 100}%` }} />
      <span style={{ width: `${(stock.held / sailing.capacity) * 100}%` }} />
    </div>
  );
}
