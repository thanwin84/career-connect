import {
  AreaChart as AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
type Props = {
  data: { date: string; count: number }[];
};
export default function AreaChartComponent({ data }: Props) {
  return (
    <ResponsiveContainer width='100%' height={360}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id='primaryAreaFill' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='5%' stopColor='rgb(var(--color-primary))' stopOpacity={0.28} />
            <stop offset='95%' stopColor='rgb(var(--color-primary))' stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray='3 3' stroke='rgb(var(--color-border))' />
        <XAxis dataKey='date' stroke='rgb(var(--color-muted))' fontSize={12} />
        <YAxis allowDecimals={false} stroke='rgb(var(--color-muted))' fontSize={12} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgb(var(--color-surface))',
            borderColor: 'rgb(var(--color-border))',
            color: 'rgb(var(--color-ink))',
            borderRadius: '0.5rem',
          }}
        />
        <Area
          type='monotone'
          dataKey='count'
          stroke='rgb(var(--color-primary))'
          strokeWidth={2}
          fill='url(#primaryAreaFill)'
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
