import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  Clock3,
  CreditCard,
  LoaderCircle,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { bookingService } from '../services';
import { BookingSummary, ErrorState, Loading, Steps } from '../components/common';
import { Button } from '../components/ui/button';
import { money } from '../lib/utils';
export function Checkout() {
  const { bookingId = '' } = useParams();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [method, setMethod] = useState<'promptpay' | 'card'>('promptpay');
  const [now, setNow] = useState(Date.now());
  const [notice, setNotice] = useState('');
  const {
    data: booking,
    isPending,
    error,
  } = useQuery({
    queryKey: ['booking', bookingId],
    queryFn: () => bookingService.getBooking(bookingId),
    refetchInterval: 5000,
  });
  const remaining = booking
    ? Math.max(0, Math.ceil((Date.parse(booking.holdExpiresAt) - now) / 1000))
    : 0;
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (booking?.status === 'confirmed')
      void navigate(`/confirmation/${booking.id}`, { replace: true });
  }, [booking, navigate]);
  const payment = useMutation({
    mutationFn: (result: 'pending' | 'success' | 'failed') =>
      bookingService.payBooking(bookingId, method, result),
    onSuccess: (b) => {
      client.setQueryData(['booking', bookingId], b);
      if (b.status === 'confirmed') void navigate(`/confirmation/${b.id}`);
      else
        setNotice(
          b.paymentStatus === 'pending'
            ? 'สถานะ Pending: กำลังรอชำระเงิน ที่นั่งยังถูกสำรองไว้ตามเวลาที่เหลือ'
            : 'จำลองการชำระเงินไม่สำเร็จ สามารถลองใหม่ได้ภายในเวลาที่สำรองที่นั่ง',
        );
    },
  });
  const cancel = useMutation({
    mutationFn: () => bookingService.cancelHold(bookingId),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['sailings'] });
      if (booking) void navigate(`/boats/${booking.boat.id}?date=${booking.sailing.date}`);
    },
  });
  if (isPending) return <Loading />;
  if (!booking || error) return <ErrorState message={error?.message} />;
  const expired = remaining === 0 || booking.status === 'cancelled';
  return (
    <div className="container booking-page">
      <Steps current={2} />
      <div className="page-title">
        <span className="eyebrow">ONE LAST STEP TO A LOVELY EVENING</span>
        <h1>ตรวจสอบและชำระเงิน</h1>
        <p>นี่คือการชำระเงินจำลอง ไม่มีการเรียกเก็บเงินจริง</p>
      </div>
      <div className="checkout-layout">
        <div>
          <div className={`hold-banner ${expired ? 'expired' : ''}`} role="status">
            <Clock3 size={22} />
            <div>
              <strong>{expired ? 'หมดเวลาสำรองที่นั่งแล้ว' : 'สำรองที่นั่งของคุณไว้แล้ว'}</strong>
              <span>
                {expired
                  ? 'ระบบคืนที่นั่งให้รอบเดินทาง กรุณาเริ่มการจองใหม่'
                  : 'กรุณาทำรายการให้เสร็จภายในเวลาที่กำหนด'}
              </span>
            </div>
            <b>
              {Math.floor(remaining / 60)
                .toString()
                .padStart(2, '0')}
              :{(remaining % 60).toString().padStart(2, '0')}
            </b>
          </div>
          {expired ? (
            <div className="form-section">
              <h2>เลือกค่ำคืนพิเศษของคุณอีกครั้ง</h2>
              <Button asChild>
                <Link to={`/boats/${booking.boat.id}?date=${booking.sailing.date}`}>
                  กลับไปเลือกรอบ <ArrowRight size={16} />
                </Link>
              </Button>
            </div>
          ) : (
            <section className="form-section payment-section">
              <h2>เลือกวิธีชำระเงิน</h2>
              <div className="payment-tabs">
                <button
                  disabled={payment.isPending}
                  onClick={() => {
                    setMethod('promptpay');
                    setNotice('');
                  }}
                  className={method === 'promptpay' ? 'active' : ''}
                >
                  <QrCode size={20} />
                  PromptPay QR
                </button>
                <button
                  disabled={payment.isPending}
                  onClick={() => {
                    setMethod('card');
                    setNotice('');
                  }}
                  className={method === 'card' ? 'active' : ''}
                >
                  <CreditCard size={20} />
                  บัตรเครดิต (ทดสอบ)
                </button>
              </div>
              {method === 'promptpay' ? (
                <div className="qr-payment">
                  <span className="promptpay-brand">
                    พร้อมเพย์ <b>PromptPay</b>
                  </span>
                  <div className="demo-qr" aria-label="ภาพ QR สำหรับสาธิต ไม่สามารถใช้ชำระเงินได้">
                    <QrCode size={148} strokeWidth={1} />
                    <span>DEMO ONLY</span>
                  </div>
                  <h3>{money(booking.quote.total)}</h3>
                  <p>ภาพประกอบเท่านั้น ไม่ใช่ QR ชำระเงินจริง</p>
                  <span className="demo-pill">DO NOT SCAN · ไม่ต้องสแกน</span>
                </div>
              ) : (
                <div className="card-payment">
                  <div className="test-card">
                    <div>
                      YOURBOAT <CreditCard size={24} />
                    </div>
                    <span>4242 &nbsp; 4242 &nbsp; 4242 &nbsp; 4242</span>
                    <small>
                      TEST CARD ONLY <b>12/30</b>
                    </small>
                  </div>
                  <p>
                    <ShieldCheck size={16} />
                    ใช้บัตรทดสอบที่กำหนดไว้เท่านั้น ไม่มีช่องรับข้อมูลบัตรจริง
                  </p>
                  <div className="form-grid">
                    <label className="form-field">
                      <span>หมายเลขบัตรทดสอบ</span>
                      <input className="input" readOnly value="4242 4242 4242 4242" />
                    </label>
                    <label className="form-field">
                      <span>วันหมดอายุ / CVC ทดสอบ</span>
                      <input className="input" readOnly value="12/30 · 123" />
                    </label>
                  </div>
                </div>
              )}
              <div className="payment-demo-actions">
                <span className="eyebrow">PROTOTYPE PAYMENT CONTROLS</span>
                <Button
                  className="full-width"
                  disabled={payment.isPending || cancel.isPending}
                  onClick={() => payment.mutate('success')}
                >
                  {payment.isPending ? (
                    <>
                      <LoaderCircle size={17} className="spin" />
                      กำลังจำลองการชำระเงิน…
                    </>
                  ) : (
                    <>
                      จำลองชำระเงินสำเร็จ <ArrowRight size={17} />
                    </>
                  )}
                </Button>
                <div className="payment-alt-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={payment.isPending || cancel.isPending}
                    onClick={() => payment.mutate('pending')}
                  >
                    จำลองรอชำระเงิน
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={payment.isPending || cancel.isPending}
                    onClick={() => payment.mutate('failed')}
                  >
                    จำลองชำระไม่สำเร็จ
                  </Button>
                </div>
                {notice && (
                  <p className="payment-notice" role="status">
                    <CircleAlert size={17} />
                    {notice}
                  </p>
                )}
                {payment.error && (
                  <p className="inline-error" role="alert">
                    {payment.error.message}
                  </p>
                )}
              </div>
            </section>
          )}
          <Button
            className="edit-booking"
            variant="ghost"
            disabled={payment.isPending || cancel.isPending || expired}
            onClick={() => cancel.mutate()}
          >
            <ArrowLeft size={16} />
            {cancel.isPending ? 'กำลังคืนที่นั่ง…' : 'คืนที่นั่งและกลับไปแก้ไขการจอง'}
          </Button>
          {cancel.error && <p className="inline-error">{cancel.error.message}</p>}
        </div>
        <aside className="checkout-aside">
          <div className="summary-card">
            <img src={booking.boat.images[0]} alt={booking.boat.imageAlt} />
            <BookingSummary booking={booking} />
            <div className="contact-summary">
              <h4>ข้อมูลผู้จอง</h4>
              <p>
                {booking.request.contact.firstName} {booking.request.contact.lastName}
              </p>
              <p>{booking.request.contact.email}</p>
              <p>{booking.request.contact.phone}</p>
              {booking.request.contact.lineId && <p>LINE: {booking.request.contact.lineId}</p>}
              {booking.request.cakeMessage && (
                <>
                  <h4>ข้อความบนเค้ก</h4>
                  <p>{booking.request.cakeMessage}</p>
                </>
              )}
              {booking.request.specialRequests && (
                <>
                  <h4>คำขอพิเศษ / ข้อมูลแพ้อาหาร</h4>
                  <p>{booking.request.specialRequests}</p>
                </>
              )}
              <small>Booking reference: {booking.reference}</small>
              <small>
                สถานะ:{' '}
                {booking.paymentStatus === 'failed'
                  ? 'ชำระเงินไม่สำเร็จ'
                  : booking.paymentStatus === 'expired'
                    ? 'หมดเวลา'
                    : 'รอชำระเงิน'}
              </small>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
