import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Search, SlidersHorizontal } from 'lucide-react';
import { useDashboard } from '../components/dashboard-context';
import { BookingTable } from '../components/booking-table';
import { isUnpaid } from '../services/reporting';
import { money, statuses } from '../lib/format';
import { exportBookings } from '../lib/export';
export function Bookings() {
  const { data, filters } = useDashboard();
  const [params] = useSearchParams();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(params.get('status') || 'all');
  const [sort, setSort] = useState('latest');
  if (!data) return null;
  const term = search.trim().toLocaleLowerCase();
  const rows = data.bookings
    .filter(
      (b) =>
        (status === 'all' || (status === 'unpaid' ? isUnpaid(b) : b.paymentStatus === status)) &&
        `${b.reference} ${b.contact.firstName} ${b.contact.lastName} ${b.contact.phone} ${b.contact.email}`
          .toLocaleLowerCase()
          .includes(term),
    )
    .sort((a, b) =>
      sort === 'amount' ? b.amount - a.amount : b.createdAt.localeCompare(a.createdAt),
    );
  return (
    <>
      <div className="booking-view-summary">
        <div>
          <span className="eyebrow">FOLLOW EVERY RESERVATION</span>
          <h2>ดูแลทุกการจอง ในที่เดียว</h2>
          <p>ค้นหาด้วยชื่อ เบอร์โทรศัพท์ อีเมล หรือ Booking Reference</p>
        </div>
        <button
          className="btn"
          onClick={() => exportBookings({ ...data, bookings: rows }, filters.date)}
        >
          <Download size={15} />
          Export รายการที่แสดง
        </button>
      </div>
      <section className="panel">
        <div className="booking-filters">
          <label className="search-input">
            <Search size={17} />
            <input
              aria-label="ค้นหาการจอง"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อ เบอร์โทร หรือหมายเลขการจอง…"
            />
            {search && (
              <button aria-label="ล้างคำค้นหา" onClick={() => setSearch('')}>
                ×
              </button>
            )}
          </label>
          <label className="status-filter">
            <SlidersHorizontal size={15} />
            <select
              aria-label="กรองสถานะชำระเงิน"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">ทุกสถานะ</option>
              <option value="unpaid">ยังไม่ชำระ (รอจ่าย + ไม่สำเร็จ)</option>
              {Object.entries(statuses).map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <select
            className="sort-select"
            aria-label="เรียงรายการจอง"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="latest">ล่าสุดก่อน</option>
            <option value="amount">ยอดเงินสูงสุดก่อน</option>
          </select>
        </div>
        <div className="table-result-count">
          พบ <strong data-testid="result-count">{rows.length}</strong> รายการ{' '}
          <span>
            ยอดการจอง {money(rows.reduce((a, b) => a + b.amount, 0))} · ค้างที่เรียกเก็บได้{' '}
            <strong data-testid="filtered-unpaid">
              {money(rows.filter(isUnpaid).reduce((a, b) => a + b.amount, 0))}
            </strong>
          </span>
        </div>
        <BookingTable
          key={`${filters.date}-${filters.boatId}-${filters.sailingId}-${search}-${status}-${sort}`}
          rows={rows}
          snapshot={data}
        />
      </section>
      <div className="endnote">
        รายการรอจ่ายและชำระไม่สำเร็จสำรองที่นั่งไว้ 15 นาที · กดดูรายละเอียดเพื่อบันทึกชำระแล้วแบบจำลอง
      </div>
    </>
  );
}
