import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addDays, format, parseISO } from 'date-fns';
import {
  ArrowUpRight,
  CalendarDays,
  CakeSlice,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  CreditCard,
  FlaskConical,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Ship,
  ShipWheel,
  X,
} from 'lucide-react';
import { DashboardProvider, useDashboard } from './dashboard-context';
import { Loading, PageError } from './common';
import { customerUrl, dateLabel, today } from '../lib/format';
import { adminService } from '../services/admin-service';
const nav = [
  { path: '/', label: 'ภาพรวม', sub: 'DASHBOARD', icon: LayoutDashboard },
  { path: '/bookings', label: 'รายการจองและชำระเงิน', sub: 'BOOKINGS', icon: CreditCard },
  { path: '/inventory', label: 'รอบเรือและที่นั่ง', sub: 'INVENTORY', icon: Ship },
  { path: '/kitchen', label: 'รายงานครัวและเค้ก', sub: 'KITCHEN REPORT', icon: CakeSlice },
];
export function Layout() {
  return (
    <DashboardProvider>
      <Shell />
    </DashboardProvider>
  );
}
function Shell() {
  const [menu, setMenu] = useState(false);
  const [help, setHelp] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const { data, raw, filters, setFilters, loading, error, reload, updatedAt } = useDashboard();
  const location = useLocation();
  const client = useQueryClient();
  const active = nav.find((n) => n.path === location.pathname) || nav[0];
  const reset = useMutation({
    mutationFn: () => adminService.resetDemo(),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['admin-day'] });
      setResetOpen(false);
    },
  });
  const moveDay = (offset: number) =>
    setFilters({ date: format(addDays(parseISO(filters.date), offset), 'yyyy-MM-dd') });
  return (
    <div className="admin-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        ข้ามไปเนื้อหา
      </a>
      {menu && <button className="nav-scrim" aria-label="ปิดเมนู" onClick={() => setMenu(false)} />}
      <aside className={`sidebar ${menu ? 'open' : ''}`}>
        <button
          className="sidebar-close icon-btn"
          aria-label="ปิดแถบเมนู"
          onClick={() => setMenu(false)}
        >
          <X size={18} />
        </button>
        <Link to="/" className="brand">
          <Ship strokeWidth={1.4} size={29} />
          <span>
            yourboat<b>.</b>
          </span>
        </Link>
        <div className="workspace-label">OPERATIONS WORKSPACE</div>
        <div className="workspace-card">
          <span className="workspace-icon">
            <ShipWheel size={20} />
          </span>
          <div>
            <strong>Yourboat Bangkok</strong>
            <small>พื้นที่สาธิตสำหรับทีมงาน</small>
          </div>
          <span className="workspace-dot" />
        </div>
        <p className="nav-label">การจัดการประจำวัน</p>
        <nav aria-label="เมนูผู้ดูแล">
          {nav.map((item) => (
            <NavLink
              key={item.path}
              to={{ pathname: item.path, search: location.search }}
              end={item.path === '/'}
              onClick={() => setMenu(false)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {item.path === '/kitchen' && (
                <span className="nav-new" aria-hidden="true">
                  NEW
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <FlaskConical size={21} />
            <strong>ลองบริหารค่ำคืนของคุณ</strong>
            <p>
              ข้อมูลตัวอย่าง ปรับสถานะชำระเงิน
              <br />
              และส่งออกรายงานได้อย่างอิสระ
            </p>
            <button onClick={() => setResetOpen(true)}>
              <RefreshCw size={13} />
              รีเซ็ตข้อมูลสาธิต
            </button>
          </div>
          <a href={customerUrl} target="_blank" rel="noreferrer" className="customer-link">
            เปิดเว็บไซต์ลูกค้า <ArrowUpRight size={15} />
          </a>
          <div className="staff-profile">
            <span>YB</span>
            <div>
              <strong>ทีมงาน Yourboat</strong>
              <small>Demo Administrator</small>
            </div>
            <span className="online-dot" />
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div>
            <button
              className="mobile-menu icon-btn"
              aria-label={menu ? 'ปิดเมนูหลัก' : 'เปิดเมนูหลัก'}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={20} /> : <Menu size={20} />}
            </button>
            <span className="breadcrumb">
              พื้นที่จัดการ <ChevronRight size={12} />
              <strong>{active.label}</strong>
            </span>
          </div>
          <div className="topbar-right">
            <span className="sync-label">
              <i />
              บันทึกในเบราว์เซอร์
            </span>
            <button className="icon-btn" aria-label="ข้อมูลเกี่ยวกับเดโม" onClick={() => setHelp(!help)}>
              <CircleHelp size={18} />
            </button>
            <span className="topbar-avatar">YB</span>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <span className="eyebrow">{active.sub} / YOURBOAT</span>
              <h1>{active.label === 'ภาพรวม' ? 'ทุกการเดินทาง อยู่ในสายตาคุณ' : active.label}</h1>
              <p>
                {dateLabel(filters.date)} <span>·</span> ภาพรวมการดำเนินงานบนสายน้ำเจ้าพระยา
              </p>
            </div>
            <button className="btn btn-outline" onClick={reload}>
              <RefreshCw size={14} />
              อัปเดตข้อมูล
            </button>
          </div>
          <div className="demo-banner">
            <FlaskConical size={17} />
            <span>
              <strong>DEMO MODE</strong> ข้อมูล Admin เป็นชุดสาธิตแยกจากเว็บลูกค้า ไม่มีการรับเงินจริง
            </span>
            <span className="demo-banner-right">YOURBOAT OPERATIONS</span>
          </div>
          {help && (
            <div className="help-panel">
              <strong>สองแอป ชุดข้อมูลสาธิตแยกกัน</strong>
              <p>
                Admin นี้เปิดให้ทดลองโดยไม่มีระบบล็อกอิน
                ข้อมูลสมมติเก็บในเบราว์เซอร์และไม่เชื่อมกับการจองจากเว็บไซต์ลูกค้า การใช้งานจริงต้องเชื่อม
                Backend/Database และระบบสิทธิ์ก่อน รายการรอจ่ายจำลองมีอายุ 15 นาที รีเซ็ตได้จากเมนูด้านซ้าย
              </p>
            </div>
          )}
          <div className="filter-toolbar">
            <div className="date-control">
              <button className="icon-btn" aria-label="วันก่อนหน้า" onClick={() => moveDay(-1)}>
                <ChevronLeft size={17} />
              </button>
              <label>
                <CalendarDays size={16} />
                <input
                  type="date"
                  aria-label="วันที่เดินทาง"
                  value={filters.date}
                  onChange={(e) => {
                    if (e.target.value) setFilters({ date: e.target.value });
                  }}
                />
              </label>
              <button className="icon-btn" aria-label="วันถัดไป" onClick={() => moveDay(1)}>
                <ChevronRight size={17} />
              </button>
            </div>
            <button
              className={`today-btn ${filters.date === today() ? 'selected' : ''}`}
              onClick={() => setFilters({ date: today() })}
            >
              วันนี้
            </button>
            <div className="filter-separator" />
            <label className="filter-select">
              <Ship size={15} />
              <select
                aria-label="เลือกเรือ"
                value={filters.boatId}
                onChange={(e) => setFilters({ boatId: e.target.value })}
              >
                <option value="all">เรือทั้งหมด</option>
                {raw?.boats.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="filter-select round-select">
              <select
                aria-label="เลือกรอบเดินทาง"
                value={filters.sailingId}
                onChange={(e) => setFilters({ sailingId: e.target.value })}
              >
                <option value="all">ทุกรอบเดินทาง</option>
                {raw?.sailings
                  .filter((s) => filters.boatId === 'all' || s.boatId === filters.boatId)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {filters.boatId === 'all'
                        ? `${raw.boats.find((b) => b.id === s.boatId)?.name} · `
                        : ''}
                      {s.label} {s.departure}
                    </option>
                  ))}
              </select>
            </label>
            <span className="updated-at">
              อัปเดต {updatedAt ? format(updatedAt, 'HH:mm:ss') : '—'}
            </span>
          </div>
          {loading ? (
            <Loading />
          ) : error ? (
            <PageError error={error} retry={reload} />
          ) : data ? (
            <Outlet />
          ) : null}
          <footer className="workspace-footer">
            <span>YOURBOAT · OPERATIONS, BEAUTIFULLY ORGANIZED.</span>
            <span>
              <i />
              Mock workspace · ไม่มีข้อมูลลูกค้าจริง
            </span>
          </footer>
        </main>
      </div>
      {resetOpen && (
        <div className="confirm-overlay" role="dialog" aria-modal="true" aria-label="รีเซ็ตข้อมูลสาธิต">
          <div>
            <RefreshCw size={28} />
            <h2>เริ่มทดลองใหม่อีกครั้ง?</h2>
            <p>
              คืนสถานะรายการสาธิตใน Admin เป็นค่าเริ่มต้น
              <br />
              ข้อมูลเว็บลูกค้าจะไม่ถูกเปลี่ยนแปลง
            </p>
            {reset.error && <p className="error">{reset.error.message}</p>}
            <div>
              <button className="btn btn-outline" onClick={() => setResetOpen(false)}>
                กลับ
              </button>
              <button className="btn" disabled={reset.isPending} onClick={() => reset.mutate()}>
                {reset.isPending ? 'กำลังรีเซ็ต…' : 'ยืนยันรีเซ็ต'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
