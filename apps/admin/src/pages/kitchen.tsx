import { AlertTriangle, CakeSlice, Check, Download, Printer, Users } from 'lucide-react';
import { useDashboard } from '../components/dashboard-context';
import { Empty } from '../components/common';
import { kitchenRows, totals } from '../services/reporting';
import { exportKitchen } from '../lib/export';
import { dateLabel, number } from '../lib/format';
export function Kitchen() {
  const { data, filters } = useDashboard();
  if (!data) return null;
  const rows = kitchenRows(data);
  const summary = totals(data);
  return (
    <>
      <div className="kitchen-heading">
        <div>
          <span className="eyebrow">A WELL-PREPARED EVENING</span>
          <h2>พร้อมเสิร์ฟ พร้อมฉลอง</h2>
          <p>รายงานทีมครัวและพนักงานบนเรือ · {dateLabel(filters.date)}</p>
        </div>
        <div>
          <button className="btn btn-outline" onClick={() => window.print()}>
            <Printer size={15} />
            พิมพ์รายงาน
          </button>
          <button className="btn" onClick={() => exportKitchen(data, filters.date)}>
            <Download size={15} />
            Export รายงานครัว CSV
          </button>
        </div>
      </div>
      <div className="kitchen-stats">
        <div>
          <Users size={22} />
          <span>
            ผู้โดยสารที่ยืนยันแล้ว
            <strong data-testid="kitchen-passengers">
              {number(summary.passengers)} <small>ท่าน</small>
            </strong>
          </span>
        </div>
        <div>
          <CakeSlice size={22} />
          <span>
            เค้กที่ต้องเตรียม
            <strong data-testid="kitchen-cakes">
              {summary.cakes} <small>ชิ้น</small>
            </strong>
          </span>
        </div>
        <div>
          <AlertTriangle size={22} />
          <span>
            แพ้อาหาร / คำขอพิเศษ
            <strong>
              {data.bookings.filter((b) => b.paymentStatus === 'paid' && b.specialRequests).length}{' '}
              <small>รายการ</small>
            </strong>
          </span>
        </div>
      </div>
      <div className="kitchen-notice">
        <Check size={17} />
        <span>
          รายงานนี้นับเฉพาะรายการชำระเงินแล้ว{' '}
          <strong>เค้กอีก {summary.unpaidCakes} ชิ้นยังรอชำระ ไม่รวมยอดเตรียม</strong>
        </span>
      </div>
      {!rows.length ? (
        <Empty />
      ) : (
        <div className="kitchen-reports">
          {rows.map((group) => (
            <section className="panel kitchen-report" key={group.sailing.id}>
              <div className="kitchen-report-header">
                <div>
                  <span className="eyebrow">
                    {group.sailing.departure}–{group.sailing.arrival} · {group.sailing.label}
                  </span>
                  <h3>{group.boat.name}</h3>
                  <p>{group.boat.pier}</p>
                </div>
                <span className="kitchen-cake-tag">
                  <CakeSlice size={18} />
                  {group.cakes} เค้กต้องเตรียม
                </span>
              </div>
              <div className="kitchen-pax">
                <span>
                  ผู้ใหญ่ <b>{group.adults}</b>
                </span>
                <span>
                  เด็ก <b>{group.children}</b>
                </span>
                <span>
                  ทารก <b>{group.infants}</b>
                </span>
                <span>
                  รวม <b>{group.adults + group.children + group.infants} ท่าน</b>
                </span>
              </div>
              <div className="kitchen-detail-columns">
                <div>
                  <h4>
                    <CakeSlice size={16} />
                    รายการเค้กและข้อความ
                  </h4>
                  {group.bookings.filter((b) => b.cakeCount > 0).length ? (
                    group.bookings
                      .filter((b) => b.cakeCount > 0)
                      .map((b) => (
                        <div className="kitchen-guest-note" key={b.id}>
                          <div>
                            <strong>
                              {b.contact.firstName} {b.contact.lastName}
                            </strong>
                            <small>{b.reference}</small>
                            <p>{b.cakeMessage || 'ไม่ระบุข้อความ'}</p>
                          </div>
                          <span>{b.cakeCount} ชิ้น</span>
                        </div>
                      ))
                  ) : (
                    <p className="muted">ไม่มีเค้กในรอบนี้</p>
                  )}
                  {group.pendingCakes > 0 && (
                    <p className="warning-text">
                      อีก {group.pendingCakes} ชิ้นยังรอชำระ ไม่ต้องเตรียมในยอดนี้
                    </p>
                  )}
                </div>
                <div>
                  <h4>
                    <AlertTriangle size={16} />
                    แพ้อาหารและคำขอพิเศษ
                  </h4>
                  {group.requests.length ? (
                    group.requests.map((b) => (
                      <div className="kitchen-request" key={b.id}>
                        <strong>
                          {b.contact.firstName} {b.contact.lastName}
                        </strong>
                        <small>{b.reference}</small>
                        <p>{b.specialRequests}</p>
                      </div>
                    ))
                  ) : (
                    <p className="muted">ไม่มีข้อมูลแพ้อาหารหรือคำขอพิเศษ</p>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
      <div className="endnote">
        รายงานสาธิต ไม่ใช่คำสั่งเตรียมอาหารจริง · CSV มีแถวสรุปรอบและรายละเอียดผู้จองแยกประเภท
        ไม่ควรบวกรวมสองประเภทซ้ำ
      </div>
    </>
  );
}
