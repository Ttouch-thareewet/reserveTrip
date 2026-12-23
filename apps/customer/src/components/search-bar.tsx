import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronDown, MapPin, Search, Users } from 'lucide-react';
import { Button } from './ui/button';
import { PassengerPicker, useContent } from './common';
import { useBookingStore } from '../store/booking';
import { defaultDate, endDate, minDate } from '../lib/utils';
export function SearchBar({
  initialDate,
  compact = false,
}: {
  initialDate?: string;
  compact?: boolean;
}) {
  const [date, setDate] = useState(initialDate || defaultDate());
  const [picker, setPicker] = useState(false);
  const [category, setCategory] = useState('all');
  const { passengers, setPassengers } = useBookingStore();
  const { data: content } = useContent();
  const navigate = useNavigate();
  return (
    <form
      className={`search-bar ${compact ? 'compact' : ''}`}
      onSubmit={(e) => {
        e.preventDefault();
        setPicker(false);
        navigate(`/boats?date=${date}&category=${category}`);
      }}
    >
      <label className="search-field experience-field">
        <MapPin size={20} />
        <span>
          <small>ประสบการณ์ที่คุณมองหา</small>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="ประเภทเรือ"
          >
            <option value="all">ล่องเรือเจ้าพระยาทั้งหมด</option>
            <option value="dinner">ดินเนอร์ครูซ</option>
            <option value="sunset">ซันเซ็ตครูซ</option>
            <option value="private">บูติกครูซ</option>
          </select>
        </span>
      </label>
      <label className="search-field">
        <CalendarDays size={20} />
        <span>
          <small>วันที่เดินทาง</small>
          <input
            required
            type="date"
            aria-label="วันที่เดินทาง"
            min={minDate()}
            max={endDate(content?.bookingHorizonDays)}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </span>
      </label>
      <div className="search-field passenger-search">
        <Users size={20} />
        <button
          className="passenger-trigger"
          type="button"
          onClick={() => setPicker(!picker)}
          aria-expanded={picker}
        >
          <small>ผู้โดยสาร</small>
          <span>
            ผู้ใหญ่ {passengers.adults}
            {passengers.children > 0 ? ` · เด็ก ${passengers.children}` : ''}
            {passengers.infants > 0 ? ` · ทารก ${passengers.infants}` : ''}{' '}
            <ChevronDown size={13} />
          </span>
        </button>
        {picker && (
          <>
            <button
              className="popover-dismiss"
              type="button"
              aria-label="ปิดจำนวนผู้โดยสาร"
              onClick={() => setPicker(false)}
            />
            <div className="passenger-popover">
              <PassengerPicker value={passengers} onChange={setPassengers} />
              <Button type="button" size="sm" onClick={() => setPicker(false)}>
                เลือกจำนวนนี้
              </Button>
            </div>
          </>
        )}
      </div>
      <Button className="search-submit" type="submit">
        <Search size={18} />
        ค้นหาเรือ
      </Button>
    </form>
  );
}
