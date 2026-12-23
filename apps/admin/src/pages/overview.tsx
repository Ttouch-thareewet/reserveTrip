import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CakeSlice,
  CircleDollarSign,
  Clock3,
  Download,
  Ship,
  Sparkles,
  Users,
} from 'lucide-react';
import { useDashboard } from '../components/dashboard-context';
import { BookingTable } from '../components/booking-table';
import { OccupancyBar } from '../components/common';
import { inventory, isUnpaid, totals } from '../services/reporting';
import { money, number } from '../lib/format';
import { exportBookings } from '../lib/export';
export function Overview() {
  const { data, filters } = useDashboard();
  const location = useLocation();
  if (!data) return null;
  const summary = totals(data);
  const paidCount = data.bookings.filter((b) => b.paymentStatus === 'paid').length;
  const unpaidCount = data.bookings.filter(isUnpaid).length;
  const endedCount = data.bookings.length - paidCount - unpaidCount;
  const denominator = data.bookings.length || 1;
  const paidAngle = (paidCount / denominator) * 360;
  const unpaidAngle = (unpaidCount / denominator) * 360;
  const latest = [...data.bookings].sort(
    (a, b) => Number(isUnpaid(b)) - Number(isUnpaid(a)) || b.createdAt.localeCompare(a.createdAt),
  );
  return (
    <>
      <section className="metric-grid" aria-label="สรุปประจำวัน">
        <Metric
          label="รายรับที่ยืนยันแล้ว"
          value={money(summary.revenue)}
          detail={`${number(summary.bookingCount)} รายการชำระแล้ว`}
          icon={CircleDollarSign}
          tone="green"
          testId="revenue"
        />
        <Metric
          label="ที่นั่งยังว่าง"
          value={number(summary.remaining)}
          unit="ที่นั่ง"
          detail={`จากความจุ ${number(summary.capacity)} ที่นั่ง · รวมทุกรอบที่เลือก`}
          icon={Ship}
          tone="blue"
          testId="remaining"
        />
        <Metric
          label="เค้กที่ต้องเตรียม"
          value={number(summary.cakes)}
          unit="ชิ้น"
          detail={`อีก ${summary.unpaidCakes} ชิ้นยังรอชำระ · ไม่นับรวม`}
          icon={CakeSlice}
          tone="gold"
          testId="cakes"
        />
        <Metric
          label="ยอดที่ยังไม่ชำระ"
          value={money(summary.unpaidAmount)}
          detail={`${summary.unpaidCount} รายการ · รวมจ่ายไม่สำเร็จ ${summary.failedCount} รายการ`}
          icon={Clock3}
          tone="orange"
          testId="unpaid"
        />
      </section>
      <div className="overview-panels">
        <section className="panel sailings-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">EVERY SEAT MATTERS</span>
              <h2>รอบเดินทางและที่นั่ง</h2>
            </div>
            <Link className="inline-link" to={{ pathname: '/inventory', search: location.search }}>
              ดูทั้งหมด <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="chart-legend">
            <span>
              <i className="dot green" />
              ชำระแล้ว
            </span>
            <span>
              <i className="dot gold" />
              สำรองรอจ่าย
            </span>
            <span>
              <i className="dot pale" />
              ว่าง
            </span>
          </div>
          <div className="sailing-list">
            {data.sailings.slice(0, 6).map((s) => {
              const stock = inventory(s, data.bookings);
              const boat = data.boats.find((b) => b.id === s.boatId)!;
              return (
                <div className="sailing-list-row" key={s.id}>
                  <div className="sailing-row-label">
                    <span className="small-ship">
                      <Ship size={17} />
                    </span>
                    <div>
                      <strong>{boat.name}</strong>
                      <small>
                        {s.label} · {s.departure}–{s.arrival}
                      </small>
                    </div>
                    <span className={`seat-label ${stock.full ? 'full' : ''}`}>
                      {s.closed ? (
                        'ปิดรอบ'
                      ) : stock.full ? (
                        'เต็มแล้ว'
                      ) : (
                        <>
                          ว่าง <b>{stock.remaining}</b> / {s.capacity}
                        </>
                      )}
                    </span>
                  </div>
                  <OccupancyBar sailing={s} bookings={data.bookings} />
                </div>
              );
            })}
          </div>
          <div className="panel-footnote">
            <Users size={13} />
            {number(summary.passengers)} ผู้โดยสารชำระแล้ว · {summary.held} ที่นั่งสำรองรอชำระ ·
            ทารกนับรวมที่นั่ง
          </div>
        </section>
        <div className="right-panels">
          <section className="panel payment-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">PAYMENT AT A GLANCE</span>
                <h2>สถานะการจอง</h2>
              </div>
              <CreditIcon />
            </div>
            <div className="payment-chart">
              <div
                className="donut"
                role="img"
                aria-label={`ชำระแล้ว ${paidCount} รอชำระ ${unpaidCount} หมดเวลาหรือยกเลิก ${endedCount} รายการ`}
                style={{
                  background: `conic-gradient(#477a6a 0deg ${paidAngle}deg,#d5ac6b ${paidAngle}deg ${paidAngle + unpaidAngle}deg,#e8e9e1 ${paidAngle + unpaidAngle}deg 360deg)`,
                }}
              >
                <div>
                  <strong>{data.bookings.length}</strong>
                  <span>รายการทั้งหมด</span>
                </div>
              </div>
              <div className="donut-legend">
                <span>
                  <i className="dot green" />
                  ชำระแล้ว <b>{paidCount}</b>
                </span>
                <span>
                  <i className="dot gold" />
                  รอจ่าย / ไม่สำเร็จ <b>{unpaidCount}</b>
                </span>
                <span>
                  <i className="dot pale" />
                  หมดเวลา / ยกเลิก <b>{endedCount}</b>
                </span>
              </div>
            </div>
            <Link
              className="payment-callout"
              to={{
                pathname: '/bookings',
                search: `${location.search}${location.search ? '&' : '?'}status=unpaid`,
              }}
            >
              <span>
                ติดตามยอดค้างชำระ<strong>{money(summary.unpaidAmount)}</strong>
              </span>
              <ArrowRight size={18} />
            </Link>
          </section>
          <section className="kitchen-teaser">
            <div className="kitchen-teaser-icon">
              <CakeSlice size={28} strokeWidth={1.3} />
            </div>
            <div>
              <span className="eyebrow">READY FOR A SPECIAL EVENING</span>
              <h3>เตรียมความสุขให้พร้อม</h3>
              <p>
                เค้ก {summary.cakes} ชิ้น ·{' '}
                {
                  data.bookings.filter((b) => b.paymentStatus === 'paid' && b.specialRequests)
                    .length
                }{' '}
                รายการมีคำขอพิเศษ
              </p>
              <Link to={{ pathname: '/kitchen', search: location.search }}>
                เปิดรายงานสำหรับทีมครัว <ArrowRight size={14} />
              </Link>
            </div>
          </section>
        </div>
      </div>
      <section className="panel bookings-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">A LITTLE ATTENTION GOES A LONG WAY</span>
            <h2>
              รายการจองที่ต้องดูแล <span className="count-pill">{summary.unpaidCount} รอชำระ</span>
            </h2>
          </div>
          <div className="panel-heading-actions">
            <button
              className="btn btn-outline btn-sm"
              onClick={() => exportBookings(data, filters.date)}
            >
              <Download size={14} />
              Export CSV
            </button>
            <Link className="inline-link" to={{ pathname: '/bookings', search: location.search }}>
              ดูทั้งหมด <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <BookingTable rows={latest} snapshot={data} compact />
      </section>
      <div className="endnote">
        <Sparkles size={14} />
        ยอดค้างไม่รวมรายการหมดเวลาหรือยกเลิก · เค้กและรายงานครัวนับเฉพาะรายการชำระแล้ว
      </div>
    </>
  );
}
function CreditIcon() {
  return (
    <span className="panel-icon">
      <CircleDollarSign size={18} />
    </span>
  );
}
function Metric({
  label,
  value,
  unit,
  detail,
  icon: Icon,
  tone,
  testId,
}: {
  label: string;
  value: string;
  unit?: string;
  detail: string;
  icon: typeof Ship;
  tone: string;
  testId: string;
}) {
  return (
    <article className={`metric metric-${tone}`}>
      <div className="metric-label">
        {label}
        <span>
          <Icon size={18} />
        </span>
      </div>
      <div className="metric-value" data-testid={testId}>
        {value}
        {unit && <small>{unit}</small>}
      </div>
      <p>{detail}</p>
    </article>
  );
}
