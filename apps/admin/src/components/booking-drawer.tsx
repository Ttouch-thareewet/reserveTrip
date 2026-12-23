import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CakeSlice,
  Check,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  Users,
  X,
} from 'lucide-react';
import type { AdminBooking, AdminSnapshot } from '../../../../packages/shared/src';
import { adminService } from '../services/admin-service';
import { isUnpaid, pax } from '../services/reporting';
import { dateLabel, methods, money, sources } from '../lib/format';
import { StatusBadge } from './common';
export function BookingDrawer({
  id,
  snapshot,
  dismiss,
}: {
  id: string;
  snapshot: AdminSnapshot;
  dismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirm, setConfirm] = useState(false);
  const client = useQueryClient();
  const booking = snapshot.bookings.find((b) => b.id === id);
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  const mutation = useMutation({
    mutationFn: () => adminService.markPaid(id),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['admin-day'] });
      setConfirm(false);
    },
  });
  if (!booking) return null;
  const boat = snapshot.boats.find((b) => b.id === booking.boatId)!;
  const sailing = snapshot.sailings.find((s) => s.id === booking.sailingId)!;
  const close = () => {
    if (mutation.isPending) return;
    dialog.current?.close();
    dismiss();
  };
  return (
    <dialog
      ref={dialog}
      className="booking-drawer"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      aria-label={`รายละเอียดการจอง ${booking.reference}`}
    >
      <div className="drawer-inner">
        <header>
          <div>
            <span className="eyebrow">BOOKING DETAILS</span>
            <h2>รายละเอียดการจอง</h2>
          </div>
          <button
            className="icon-btn"
            aria-label="ปิดรายละเอียด"
            onClick={close}
            disabled={mutation.isPending}
          >
            <X size={21} />
          </button>
        </header>
        <div className="drawer-reference">
          <span>{booking.reference}</span>
          <StatusBadge status={booking.paymentStatus} />
        </div>
        <section>
          <h3>
            {booking.contact.firstName} {booking.contact.lastName}
          </h3>
          <p>
            <Mail size={14} />
            {booking.contact.email}
          </p>
          <p>
            <Phone size={14} />
            {booking.contact.phone}
          </p>
          <div className="source-tag">
            จองผ่าน {sources[booking.source]} · LINE: {booking.contact.lineId}
          </div>
        </section>
        <section className="drawer-trip">
          <div className="trip-icon">
            <ShipIcon />
          </div>
          <span className="eyebrow">YOUR EVENING ON THE RIVER</span>
          <h3>{boat.name}</h3>
          <p>
            {dateLabel(booking.date)} · {sailing.label}
          </p>
          <strong>
            {sailing.departure}–{sailing.arrival} น.
          </strong>
          <p>
            <MapPin size={14} />
            {boat.pier}
          </p>
        </section>
        <section>
          <h4>
            <Users size={16} />
            ผู้โดยสาร {pax(booking)} ท่าน
          </h4>
          <div className="passenger-summary">
            <span>
              ผู้ใหญ่ <strong>{booking.passengers.adults}</strong>
            </span>
            <span>
              เด็ก <strong>{booking.passengers.children}</strong>
            </span>
            <span>
              ทารก <strong>{booking.passengers.infants}</strong>
            </span>
          </div>
          <h4>
            <CakeSlice size={16} />
            เค้กวันเกิด {booking.cakeCount} ชิ้น
          </h4>
          <p className="cake-message">{booking.cakeMessage || 'ไม่มีข้อความบนเค้ก'}</p>
          {booking.paymentStatus !== 'paid' && booking.cakeCount > 0 && (
            <small className="warning-text">ยังไม่รวมในยอดเค้กที่ต้องเตรียม เนื่องจากยังไม่ชำระเงิน</small>
          )}
          {booking.specialRequests && (
            <div className="allergy-box">
              <AlertTriangle size={16} />
              <div>
                <strong>แพ้อาหาร / คำขอพิเศษ</strong>
                <p>{booking.specialRequests}</p>
              </div>
            </div>
          )}
        </section>
        <section>
          <h4>
            <CreditCard size={16} />
            รายละเอียดการชำระเงิน
          </h4>
          <div className="drawer-money">
            <span>ยอดการจอง</span>
            <strong>{money(booking.amount)}</strong>
          </div>
          <div className="money-line">
            <span>ชำระแล้ว</span>
            <span>{money(booking.paymentStatus === 'paid' ? booking.amount : 0)}</span>
          </div>
          <div className="money-line">
            <span>ยอดค้างที่ยังเรียกเก็บได้</span>
            <span>{money(isUnpaid(booking) ? booking.amount : 0)}</span>
          </div>
          <p className="muted">ช่องทาง: {methods[booking.paymentMethod]} (จำลอง)</p>
          {booking.holdExpiresAt && isUnpaid(booking) && (
            <p className="warning-text">
              สำรองที่นั่งถึง {new Date(booking.holdExpiresAt).toLocaleTimeString('th-TH')}
            </p>
          )}
        </section>
        {isUnpaid(booking) && (
          <div className="drawer-payment-action">
            {confirm ? (
              <>
                <p>ยืนยันว่ารายการสาธิตนี้ชำระครบ {money(booking.amount)} แล้ว?</p>
                <div>
                  <button className="btn btn-outline" onClick={() => setConfirm(false)}>
                    กลับ
                  </button>
                  <button
                    className="btn"
                    disabled={mutation.isPending}
                    onClick={() => mutation.mutate()}
                  >
                    {mutation.isPending ? 'กำลังบันทึก…' : 'ยืนยันชำระแล้ว (จำลอง)'}
                  </button>
                </div>
              </>
            ) : (
              <button className="btn full-width" onClick={() => setConfirm(true)}>
                <Check size={17} />
                บันทึกชำระแล้ว (จำลอง)
              </button>
            )}
            {mutation.error && (
              <p className="error" role="alert">
                {mutation.error.message}
              </p>
            )}
          </div>
        )}
        {mutation.isSuccess && booking.paymentStatus === 'paid' && (
          <p className="payment-saved" role="status">
            บันทึกชำระเงินจำลองเรียบร้อยแล้ว ยอดสรุปและรายงานครัวอัปเดตแล้ว
          </p>
        )}
        <p className="drawer-disclaimer">ข้อมูลสาธิตเท่านั้น ไม่มีการรับเงินจริงหรือส่งแจ้งเตือนลูกค้า</p>
      </div>
    </dialog>
  );
}
function ShipIcon() {
  return <span>YB</span>;
}
export type { AdminBooking };
