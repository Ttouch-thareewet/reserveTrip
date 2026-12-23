import { createContext, useContext, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import type { AdminFilters, AdminSnapshot } from '../../../../packages/shared/src';
import { adminService } from '../services/admin-service';
import { selectSnapshot } from '../services/reporting';
import { today } from '../lib/format';
interface DashboardState {
  raw?: AdminSnapshot;
  data?: AdminSnapshot;
  filters: AdminFilters;
  setFilters: (next: Partial<AdminFilters>) => void;
  loading: boolean;
  error: Error | null;
  reload: () => void;
  updatedAt: number;
}
const Context = createContext<DashboardState | null>(null);
export function DashboardProvider({ children }: { children: ReactNode }) {
  const [params, setParams] = useSearchParams();
  const filters = {
    date: params.get('date') || today(),
    boatId: params.get('boat') || 'all',
    sailingId: params.get('sailing') || 'all',
  };
  const query = useQuery({
    queryKey: ['admin-day', filters.date],
    queryFn: () => adminService.getDay(filters.date),
    refetchInterval: 10_000,
  });
  const setFilters = (next: Partial<AdminFilters>) => {
    const merged = { ...filters, ...next };
    if (next.date || next.boatId) merged.sailingId = 'all';
    setParams({ date: merged.date, boat: merged.boatId, sailing: merged.sailingId });
  };
  return (
    <Context.Provider
      value={{
        raw: query.data,
        data: query.data ? selectSnapshot(query.data, filters) : undefined,
        filters,
        setFilters,
        loading: query.isPending,
        error: query.error,
        reload: () => {
          void query.refetch();
        },
        updatedAt: query.dataUpdatedAt,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useDashboard() {
  const context = useContext(Context);
  if (!context) throw new Error('Missing dashboard provider');
  return context;
}
