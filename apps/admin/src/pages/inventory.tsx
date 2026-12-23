import { ArrowUpRight, CakeSlice, Ship, Users } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useDashboard } from '../components/dashboard-context';
import { Empty, OccupancyBar } from '../components/common';
import { inventory } from '../services/reporting';
import { number } from '../lib/format';
export function Inventory() {
  const { data, filters } = useDashboard();
  const location = useLocation();
  if (!data) return null;
  const full = data.sailings.filter((s) => inventory(s, data.bookings).full).length;
  return (
    <>
      <div className="inventory-heading">
        <div>
          <h2>วางแผนที่นั่งให้ทุกการเดินทาง</h2>
          <p>
            {data.sailings.length} รอบที่แสดง · <span>{full} รอบเต็มแล้ว</span>
          </p>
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
      </div>
      {!data.sailings.length ? (
        <Empty />
      ) : (
        <div className="inventory-grid">
          {data.sailings.map((s) => {
            const boat = data.boats.find((b) => b.id === s.boatId)!;
            const stock = inventory(s, data.bookings);
            const cakes = data.bookings
              .filter((b) => b.sailingId === s.id && b.paymentStatus === 'paid')
              .reduce((a, b) => a + b.cakeCount, 0);
            const search = new URLSearchParams(location.search);
            search.set('date', filters.date);
            search.set('boat', s.boatId);
            search.set('sailing', s.id);
            return (
              <article className="panel inventory-card" key={s.id}>
                <div className="inventory-card-top">
                  <span className="inventory-boat-icon">
                    <Ship size={23} strokeWidth={1.4} />
                  </span>
                  <span
                    className={`inventory-status ${s.closed ? 'closed' : stock.full ? 'full' : stock.remaining <= 10 ? 'limited' : ''}`}
                  >
                    {s.closed
                      ? 'ปิดรอบเดินทาง'
                      : stock.full
                        ? 'เต็มแล้ว'
                        : stock.remaining <= 10
                          ? 'เหลือน้อย'
                          : 'เปิดให้จอง'}
                  </span>
                </div>
                <h3>{boat.name}</h3>
                <p>
                  {s.label} <span>·</span> {s.departure}–{s.arrival} น.
                </p>
                <div className="inventory-big-number">
                  <strong>{number(stock.remaining)}</strong>
                  <span>
                    ที่นั่งว่าง<small>จาก {number(s.capacity)} ที่นั่ง</small>
                  </span>
                </div>
                <OccupancyBar sailing={s} bookings={data.bookings} />
                <div className="inventory-breakdown">
                  <span>
                    <i className="dot green" />
                    ชำระแล้ว <b>{stock.confirmed}</b>
                  </span>
                  <span>
                    <i className="dot gold" />
                    รอจ่าย <b>{stock.held}</b>
                  </span>
                </div>
                <div className="inventory-card-bottom">
                  <span>
                    <Users size={14} />
                    {stock.used} ผู้โดยสารสำรองรวม
                  </span>
                  <span>
                    <CakeSlice size={14} />
                    {cakes} เค้กต้องเตรียม
                  </span>
                </div>
                <Link
                  to={{ pathname: '/bookings', search: `?${search}` }}
                  className="inventory-detail-link"
                >
                  ดูรายการจองในรอบนี้ <ArrowUpRight size={15} />
                </Link>
              </article>
            );
          })}
        </div>
      )}
      <div className="endnote">
        ทารกนับรวมในจำนวนที่นั่ง · รายการหมดเวลาหรือยกเลิกคืนที่นั่งแล้ว · ข้อมูล Inventory เป็นชุดจำลองของ Admin
      </div>
    </>
  );
}
