import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
type Props = {
  data: { date: string; count: number }[];
};
export default function BarChartComponent({ data }: Props) {
  return (
    <ResponsiveContainer width='100%' height={320}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray='3 3' stroke='rgb(var(--color-border))' vertical={false} />
        <XAxis dataKey='date' stroke='rgb(var(--color-muted))' fontSize={12} />
        <YAxis allowDecimals={false} stroke='rgb(var(--color-muted))' fontSize={12} />
        <Tooltip
          cursor={{ fill: 'rgb(var(--color-surface-subtle))' }}
          contentStyle={{
            backgroundColor: 'rgb(var(--color-surface))',
            borderColor: 'rgb(var(--color-border))',
            color: 'rgb(var(--color-ink))',
            borderRadius: '0.5rem',
          }}
        />
        <Bar
          dataKey='count'
          fill='rgb(var(--color-primary))'
          radius={[6, 6, 0, 0]}
          barSize={52}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
