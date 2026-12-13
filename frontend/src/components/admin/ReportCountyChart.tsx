import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import AdminEmptyState from './AdminEmptyState';

export default function ReportCountyChart({ data }: { data?: any }) {
  const chartData: any[] = React.useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) {
      return data.map((item) => ({
        county: item.county || item.name || item.label || 'Unknown',
        count: Number(item.count ?? item.value ?? 0)
      }));
    }
    if (typeof data === 'object') {
      return Object.entries(data).map(([county, count]) => ({
        county,
        count: typeof count === 'object' && count !== null ? Number((count as any).count ?? (count as any).value ?? 0) : Number(count) || 0
      }));
    }
    return [];
  }, [data]);

  if (chartData.length === 0 || chartData.every((d) => d.count === 0)) {
    return <AdminEmptyState title="No county breakdown" description="No geographic data points found." />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <XAxis dataKey="county" tick={{ fontSize: 11, fill: '#64748B' }} />
          <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
          <Tooltip contentStyle={{ backgroundColor: '#0B2545', color: '#fff', borderRadius: '8px', fontSize: '12px' }} />
          <Bar dataKey="count" fill="#334E68" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
