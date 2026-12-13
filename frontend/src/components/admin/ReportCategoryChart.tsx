import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import AdminEmptyState from './AdminEmptyState';

export default function ReportCategoryChart({ data }: { data?: any }) {
  const chartData: any[] = React.useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) {
      return data.map((item) => ({
        category: item.category || item.name || item.label || 'General',
        count: Number(item.count ?? item.value ?? 0)
      }));
    }
    if (typeof data === 'object') {
      return Object.entries(data).map(([category, count]) => ({
        category,
        count: typeof count === 'object' && count !== null ? Number((count as any).count ?? (count as any).value ?? 0) : Number(count) || 0
      }));
    }
    return [];
  }, [data]);

  if (chartData.length === 0 || chartData.every((d) => d.count === 0)) {
    return <AdminEmptyState title="No category metrics" description="No categorized reports found." />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
          <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
          <YAxis dataKey="category" type="category" width={110} tick={{ fontSize: 11, fill: '#64748B' }} />
          <Tooltip contentStyle={{ backgroundColor: '#0B2545', color: '#fff', borderRadius: '8px', fontSize: '12px' }} />
          <Bar dataKey="count" fill="#0B2545" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
