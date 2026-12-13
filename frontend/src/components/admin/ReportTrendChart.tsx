import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import AdminEmptyState from './AdminEmptyState';

export default function ReportTrendChart({ data }: { data?: any }) {
  const chartData: any[] = React.useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) {
      return data.map((item) => ({
        displayDate: item.displayDate || item.date || item.period || '—',
        count: Number(item.count ?? item.value ?? 0)
      }));
    }
    if (typeof data === 'object') {
      return Object.entries(data).map(([date, count]) => ({
        displayDate: date,
        count: typeof count === 'object' && count !== null ? Number((count as any).count ?? (count as any).value ?? 0) : Number(count) || 0
      }));
    }
    return [];
  }, [data]);

  if (chartData.length === 0 || chartData.every((d) => d.count === 0)) {
    return <AdminEmptyState title="No trend data" description="No report activities recorded." />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis dataKey="displayDate" tick={{ fontSize: 11, fill: '#64748B' }} />
          <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
          <Tooltip contentStyle={{ backgroundColor: '#0B2545', borderColor: '#0B2545', color: '#fff', borderRadius: '8px', fontSize: '12px' }} />
          <Area type="monotone" dataKey="count" stroke="#D49B24" fill="#FEF7DA" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
