import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Ship, Sunset, Utensils, Sparkles } from 'lucide-react';
import { bookingService } from '../services';
import { BoatCard } from '../components/boat-card';
import { SearchBar } from '../components/search-bar';
import { ErrorState, Loading } from '../components/common';
import { Button } from '../components/ui/button';
const categories = [
  { id: 'all', label: 'ประสบการณ์ทั้งหมด', icon: Ship },
  { id: 'dinner', label: 'ดินเนอร์ครูซ', icon: Utensils },
  { id: 'sunset', label: 'ซันเซ็ตครูซ', icon: Sunset },
  { id: 'private', label: 'บูติกครูซ', icon: Sparkles },
];
export function Listing() {
  const [params, setParams] = useSearchParams();
  const [sort, setSort] = useState('recommended');
  const category = params.get('category') || 'all';
  const date = params.get('date') || undefined;
  const ids = params.get('boatIds')?.split(',');
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['boats'],
    queryFn: () => bookingService.getBoats(),
  });
  const boats = data
    ?.filter((b) => (category === 'all' || b.category === category) && (!ids || ids.includes(b.id)))
    .sort((a, b) =>
      sort === 'low'
        ? a.startingPrice - b.startingPrice
        : sort === 'high'
          ? b.startingPrice - a.startingPrice
          : b.rating - a.rating,
    );
  return (
    <>
      <section className="page-intro">
        <div className="container">
          <span className="eyebrow">FIND YOUR PERFECT EVENING</span>
          <h1>ทุกค่ำคืน มีเรือที่ใช่สำหรับคุณ</h1>
          <p>เลือกดินเนอร์ วิวสวย และประสบการณ์ที่อยากจดจำ</p>
          <SearchBar key={date} compact initialDate={date} />
        </div>
      </section>
      <section className="container listing-section">
        <div className="filter-row">
          <div className="category-tabs">
            {categories.map((c) => (
              <button
                className={category === c.id ? 'active' : ''}
                key={c.id}
                onClick={() => {
                  const next = new URLSearchParams(params);
                  next.set('category', c.id);
                  next.delete('boatIds');
                  setParams(next);
                }}
              >
                <c.icon size={16} />
                {c.label}
              </button>
            ))}
          </div>
          <label className="sort">
            <SlidersHorizontal size={15} />
            <select aria-label="เรียงลำดับเรือ" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recommended">แนะนำสำหรับคุณ</option>
              <option value="low">ราคาต่ำไปสูง</option>
              <option value="high">ราคาสูงไปต่ำ</option>
            </select>
          </label>
        </div>
        <div className="results-count">
          ค้นพบ <strong>{boats?.length || 0} ประสบการณ์</strong> บนสายน้ำ{' '}
          <span>ราคาเริ่มต้น · ตรวจสอบราคาจริงตามวันและรอบในหน้ารายละเอียด</span>
        </div>
        {isPending ? (
          <Loading />
        ) : error ? (
          <ErrorState
            message={error.message}
            retry={() => {
              void refetch();
            }}
          />
        ) : boats?.length ? (
          <div className="boat-grid">
            {boats.map((b) => (
              <BoatCard boat={b} date={date} key={b.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Ship size={42} />
            <h2>ยังไม่มีเรือในตัวเลือกนี้</h2>
            <Button onClick={() => setParams({ category: 'all' })}>ดูเรือทั้งหมด</Button>
          </div>
        )}
      </section>
    </>
  );
}
