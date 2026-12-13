import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import AdminEmptyState from './AdminEmptyState';

const COLORS = ['#0B2545', '#D49B24', '#007A3D', '#627D98', '#C8102E', '#3B82F6', '#8B5CF6', '#64748B'];

export default function ReportStatusChart({ data }: { data?: any }) {
  // Normalize data into an array regardless of whether an object or array is passed
  const chartData: any[] = React.useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) {
      return data.map((item) => ({
        status: item.status || item.name || item.label || 'Unknown',
        count: Number(item.count ?? item.value ?? 0)
      }));
    }
    if (typeof data === 'object') {
      return Object.entries(data).map(([status, count]) => ({
        status,
        count: typeof count === 'object' && count !== null ? Number((count as any).count ?? (count as any).value ?? 0) : Number(count) || 0
      }));
    }
    return [];
  }, [data]);

  if (chartData.length === 0 || chartData.every((d) => d.count === 0)) {
    return <AdminEmptyState title="No status metrics" description="No report statuses found." />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={chartData} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} label>
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ backgroundColor: '#0B2545', color: '#fff', borderRadius: '8px', fontSize: '12px' }} />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
