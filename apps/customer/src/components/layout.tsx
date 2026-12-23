import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, Anchor, Mail, Menu, Phone, Ship, X } from 'lucide-react';
import { Button } from './ui/button';
import { useContent } from './common';
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`logo ${light ? 'light' : ''}`} aria-label="Yourboat หน้าแรก">
      <span className="logo-icon">
        <Ship strokeWidth={1.5} size={28} />
      </span>
      yourboat<span className="logo-dot">.</span>
    </Link>
  );
}
export function Layout() {
  const [open, setOpen] = useState(false);
  const { data } = useContent();
  const location = useLocation();
  const home = location.pathname === '/';
  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('main');
          main?.focus();
          main?.scrollIntoView();
        }}
      >
        ข้ามไปเนื้อหา
      </a>
      <header className="site-header">
        <div className="nav-shell">
          <Logo />
          <nav className={open ? 'main-nav open' : 'main-nav'} aria-label="เมนูหลัก">
            <NavLink to="/" onClick={() => setOpen(false)}>
              หน้าแรก
            </NavLink>
            <NavLink to="/boats" onClick={() => setOpen(false)}>
              เรือและแพ็กเกจ
            </NavLink>
            <Link to="/#promotions" onClick={() => setOpen(false)}>
              โปรโมชั่น <span className="nav-gold-dot" />
            </Link>
            <NavLink to="/information/contact" onClick={() => setOpen(false)}>
              ติดต่อเรา
            </NavLink>
          </nav>
          <div className="nav-actions">
            <Link className="my-booking" to="/my-booking">
              <Anchor size={16} />
              <span>การจองของฉัน</span>
            </Link>
            <span className="nav-divider" />
            <span className="language-label">TH</span>
            <button
              aria-label={open ? 'ปิดเมนู' : 'เปิดเมนู'}
              className="menu-toggle"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <section className="help-strip">
        <div className="container help-inner">
          <div>
            <span className="eyebrow">WE'RE HERE FOR YOU</span>
            <h2>ให้เราช่วยวางแผนค่ำคืนพิเศษของคุณ</h2>
            <p>มีคำถาม หรือต้องการจองสำหรับกลุ่ม? เราพร้อมดูแลคุณ</p>
          </div>
          <Button asChild variant="outline">
            <Link to="/information/contact">
              พูดคุยกับทีมงาน <ArrowUpRight size={17} />
            </Link>
          </Button>
        </div>
      </section>
      <footer className="site-footer">
        <div className="container footer-top">
          <div className="footer-brand">
            <Logo light />
            <p>Beautiful moments, beautifully afloat.</p>
            <span>ค้นพบความสุขเล็ก ๆ บนสายน้ำเจ้าพระยา</span>
          </div>
          <div>
            <h4>ออกเดินทางกับเรา</h4>
            <Link to="/boats">เรือและแพ็กเกจทั้งหมด</Link>
            <Link to="/#promotions">โปรโมชั่นและช่วงเวลาพิเศษ</Link>
            <Link to="/my-booking">ตรวจสอบการจอง</Link>
          </div>
          <div>
            <h4>ข้อมูลที่เป็นประโยชน์</h4>
            <Link to="/information/faq">คำถามที่พบบ่อย</Link>
            <Link to="/information/terms">เงื่อนไขการให้บริการ</Link>
            <Link to="/information/contact">ติดต่อ Yourboat</Link>
          </div>
          <div>
            <h4>ติดต่อเรา</h4>
            <span>
              <Phone size={14} />
              {data?.contact.phone}
            </span>
            <span>
              <Mail size={14} />
              {data?.contact.email}
            </span>
            <small>{data?.contact.hours}</small>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Yourboat. Made for memorable evenings.</span>
          <span className="demo-note">
            <i /> FRONTEND PROTOTYPE · ไม่มีการชำระเงินจริง
          </span>
        </div>
      </footer>
      {!home && <div className="prototype-ribbon">DEMO EXPERIENCE</div>}
    </>
  );
}
