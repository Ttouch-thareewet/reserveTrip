import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CakeSlice,
  Check,
  CircleCheck,
  Download,
  Mail,
  MapPin,
  Printer,
  Users,
} from 'lucide-react';
import { bookingService } from '../services';
import { BookingSummary, ErrorState, Loading, Steps } from '../components/common';
import { Button } from '../components/ui/button';
import { dateLabel, money } from '../lib/utils';
export function Confirmation() {
  const { bookingId = '' } = useParams();
  const {
    data: booking,
    isPending,
    error,
  } = useQuery({
    queryKey: ['booking', bookingId],
    queryFn: () => bookingService.getBooking(bookingId),
  });
  if (isPending) return <Loading />;
  if (!booking || error) return <ErrorState message={error?.message} />;
  if (booking.status !== 'confirmed')
    return (
      <div className="container empty-state">
        <h1>
          {booking.status === 'held' ? 'รายการจองนี้ยังรอชำระเงิน' : 'รายการจองนี้ถูกยกเลิกหรือหมดเวลา'}
        </h1>
        <p>{booking.reference}</p>
        <Button asChild>
          <Link
            to={booking.status === 'held' ? `/checkout/${booking.id}` : `/boats/${booking.boat.id}`}
          >
            {booking.status === 'held' ? 'ไปหน้าชำระเงินจำลอง' : 'เริ่มจองใหม่'}
          </Link>
        </Button>
      </div>
    );
  const download = () => {
    const text = [
      'YOURBOAT — DEMO BOOKING / ไม่ใช่บัตรโดยสารจริง',
      `Reference: ${booking.reference}`,
      `Guest: ${booking.request.contact.firstName} ${booking.request.contact.lastName}`,
      `Boat: ${booking.boat.name}`,
      `Date: ${booking.sailing.date} ${booking.sailing.departure}–${booking.sailing.arrival}`,
      `Adults: ${booking.request.passengers.adults}, Children: ${booking.request.passengers.children}, Infants: ${booking.request.passengers.infants}`,
      `Cakes: ${booking.request.cakeCount}`,
      `Cake message: ${booking.request.cakeMessage || '-'}`,
      `Requests: ${booking.request.specialRequests || '-'}`,
      `Total: ${money(booking.quote.total)}`,
      `Status: CONFIRMED (MOCK)`,
      booking.boat.boardingInstructions,
    ].join('\n');
    const url = URL.createObjectURL(
      new Blob(['\ufeff', text], { type: 'text/plain;charset=utf-8' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `${booking.reference}-demo.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="container confirmation-page">
      <Steps current={3} />
      <div className="confirmation-header">
        <div className="success-circle">
          <Check size={30} />
        </div>
        <span className="eyebrow">YOU'RE ALL SET FOR A BEAUTIFUL EVENING</span>
        <h1>แล้วพบกัน…บนสายน้ำ</h1>
        <p>
          การจองจำลองสำเร็จแล้ว คุณ{booking.request.contact.firstName}
          <br />
          เราพร้อมเป็นส่วนหนึ่งของค่ำคืนที่น่าจดจำของคุณ
        </p>
        <span className="confirmed-tag">
          <CircleCheck size={15} /> CONFIRMED · ยืนยันแล้ว (จำลอง)
        </span>
      </div>
      <div className="confirmation-ticket">
        <div className="ticket-top">
          <div>
            <span className="eyebrow">YOUR BOARDING MOMENT</span>
            <h2>{booking.boat.name}</h2>
            <p>
              {dateLabel(booking.sailing.date)} · {booking.sailing.label} ·{' '}
              {booking.sailing.departure}–{booking.sailing.arrival} น.
            </p>
          </div>
          <div className="booking-reference">
            <small>BOOKING REFERENCE</small>
            <strong>{booking.reference}</strong>
          </div>
        </div>
        <div className="ticket-body">
          <div className="ticket-details">
            <h3>
              {booking.request.contact.firstName} {booking.request.contact.lastName}
            </h3>
            <p>
              {booking.request.contact.email} · {booking.request.contact.phone}
            </p>
            <div className="ticket-facts">
              <div>
                <Users size={20} />
                <span>
                  <strong>ผู้ร่วมเดินทาง</strong>
                  <small>
                    ผู้ใหญ่ {booking.request.passengers.adults} · เด็ก{' '}
                    {booking.request.passengers.children} · ทารก{' '}
                    {booking.request.passengers.infants}
                  </small>
                </span>
              </div>
              <div>
                <CakeSlice size={20} />
                <span>
                  <strong>เค้กวันเกิด {booking.request.cakeCount} ชิ้น</strong>
                  <small>{booking.request.cakeMessage || 'ไม่มีข้อความบนเค้ก'}</small>
                </span>
              </div>
              <div>
                <MapPin size={20} />
                <span>
                  <strong>{booking.boat.pier}</strong>
                  <small>เช็กอินก่อนเวลาเรือออก 30 นาที</small>
                </span>
              </div>
            </div>
            <div className="request-box">
              <strong>คำขอพิเศษ / ข้อมูลแพ้อาหาร</strong>
              <p>{booking.request.specialRequests || 'ไม่มีคำขอพิเศษ'}</p>
            </div>
            <div className="boarding-info">
              <h4>รายละเอียดการขึ้นเรือ</h4>
              <p>{booking.boat.boardingInstructions}</p>
            </div>
          </div>
          <div className="ticket-summary">
            <BookingSummary booking={booking} />
          </div>
        </div>
        <div className="ticket-email">
          <Mail size={19} />
          <span>
            จำลองการส่งอีเมลยืนยันไปที่ <strong>{booking.request.contact.email}</strong>
            <small>ไม่มีการส่งอีเมลจริง สามารถดาวน์โหลดหรือพิมพ์รายละเอียดด้านล่างได้</small>
          </span>
        </div>
      </div>
      <div className="confirmation-actions">
        <Button variant="outline" onClick={download}>
          <Download size={17} />
          บันทึกรายละเอียดจำลอง
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer size={17} />
          พิมพ์รายละเอียด
        </Button>
        <Button asChild>
          <Link to="/boats">
            ค้นพบประสบการณ์อื่น <ArrowRight size={17} />
          </Link>
        </Button>
      </div>
      <p className="confirmation-disclaimer">เอกสารและการยืนยันนี้เป็นข้อมูลสาธิต ไม่สามารถใช้ขึ้นเรือได้จริง</p>
    </div>
  );
}
