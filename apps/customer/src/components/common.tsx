import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  Minus,
  Plus,
  Ship,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type {
  PassengerCounts,
  Booking,
  Sailing,
  PriceQuote,
} from '../../../../packages/shared/src';
import { bookingService } from '../services';
import { money, dateLabel } from '../lib/utils';
import { Button } from './ui/button';
export const useContent = () =>
  useQuery({
    queryKey: ['content'],
    queryFn: () => bookingService.getContent(),
    staleTime: 60_000,
  });
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" size={28} />
      <span>กำลังเตรียมประสบการณ์ดี ๆ ให้คุณ…</span>
    </div>
  );
}
export function ErrorState({ message, retry }: { message?: string; retry?: () => void }) {
  return (
    <div className="empty-state">
      <Ship size={40} />
      <h2>ยังไม่สามารถทำรายการได้</h2>
      <p>{message || 'กรุณาลองใหม่อีกครั้ง'}</p>
      {retry ? (
        <Button onClick={retry}>ลองอีกครั้ง</Button>
      ) : (
        <Button asChild>
          <Link to="/boats">
            เลือกเรือ <ArrowRight size={16} />
          </Link>
        </Button>
      )}
    </div>
  );
}
export function BackLink({
  to = '/boats',
  children = 'กลับไปเลือกเรือ',
}: {
  to?: string;
  children?: React.ReactNode;
}) {
  return (
    <Link className="back-link" to={to}>
      <ArrowLeft size={16} />
      {children}
    </Link>
  );
}
export function PassengerPicker({
  value,
  onChange,
}: {
  value: PassengerCounts;
  onChange: (p: PassengerCounts) => void;
}) {
  return (
    <div className="passenger-picker">
      {(
        [
          ['adults', 'ผู้ใหญ่', 'อายุ 11 ปีขึ้นไป', 1],
          ['children', 'เด็ก', 'อายุ 4–10 ปี', 0],
          ['infants', 'ทารก', 'อายุต่ำกว่า 4 ปี', 0],
        ] as const
      ).map(([key, title, age, min]) => (
        <div className="passenger-row" key={key}>
          <div>
            <strong>{title}</strong>
            <small>{age}</small>
          </div>
          <div className="stepper">
            <button
              type="button"
              aria-label={`ลด${title}`}
              disabled={value[key] <= min}
              onClick={() => onChange({ ...value, [key]: value[key] - 1 })}
            >
              <Minus size={14} />
            </button>
            <span>{value[key]}</span>
            <button
              type="button"
              aria-label={`เพิ่ม${title}`}
              disabled={Object.values(value).reduce((a, b) => a + b, 0) >= 30}
              onClick={() => onChange({ ...value, [key]: value[key] + 1 })}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
export function Steps({ current }: { current: number }) {
  return (
    <div className="booking-steps">
      {['เลือกรอบเดินทาง', 'ข้อมูลการจอง', 'ชำระเงิน', 'ยืนยันการจอง'].map((label, index) => (
        <div className={index <= current ? 'step active' : 'step'} key={label}>
          <span>{index < current ? <Check size={13} /> : `0${index + 1}`}</span>
          <p>{label}</p>
        </div>
      ))}
    </div>
  );
}
export function Summary({
  boatName,
  sailing,
  quote,
  passengers,
  cakeCount = 0,
}: {
  boatName: string;
  sailing: Sailing;
  quote: PriceQuote;
  passengers: PassengerCounts;
  cakeCount?: number;
}) {
  return (
    <div className="summary">
      <div className="eyebrow">YOUR EVENING, AT A GLANCE</div>
      <h3>{boatName}</h3>
      <p className="summary-date">
        {dateLabel(sailing.date)} · {sailing.departure}–{sailing.arrival} น.
      </p>
      <div className="summary-lines">
        <div>
          <span>
            ผู้ใหญ่ {passengers.adults} × {money(sailing.adultPrice)}
          </span>
          <strong>{money(quote.adultSubtotal)}</strong>
        </div>
        {passengers.children > 0 && (
          <div>
            <span>
              เด็ก {passengers.children} × {money(sailing.childPrice)}
            </span>
            <strong>{money(quote.childSubtotal)}</strong>
          </div>
        )}
        {passengers.infants > 0 && (
          <div>
            <span>ทารก {passengers.infants} ท่าน</span>
            <strong>{money(quote.infantSubtotal)}</strong>
          </div>
        )}
        {cakeCount > 0 && (
          <div>
            <span>เค้กวันเกิด {cakeCount} ชิ้น</span>
            <strong>{money(quote.cakeSubtotal)}</strong>
          </div>
        )}
      </div>
      <div className="summary-total">
        <span>
          ยอดรวมทั้งสิ้น<small>รวมภาษีและค่าบริการแล้ว</small>
        </span>
        <strong>{money(quote.total)}</strong>
      </div>
      <div className="summary-safe">
        <ShieldCheck size={16} /> การจองและการชำระเงินจำลอง
      </div>
    </div>
  );
}
export function BookingSummary({ booking }: { booking: Booking }) {
  return (
    <Summary
      boatName={booking.boat.name}
      sailing={booking.sailing}
      quote={booking.quote}
      passengers={booking.request.passengers}
      cakeCount={booking.request.cakeCount}
    />
  );
}
