'use client';

import { useState } from 'react';
import { BarChart, AreaChart } from '.';
type Props = {
  data: { date: string; count: number }[];
  className?: string;
};
export default function ChartsContainers({ data, className }: Props) {
  const [barChart, setBarChart] = useState(true);
  return (
    <section
      className={`mx-6 mb-8 bg-surface border border-border rounded-xl shadow-sm p-6 transition-colors duration-200 ${className ?? ''}`}
    >
      <div className='flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border'>
        <div>
          <h2 className='text-lg font-semibold text-ink'>
            Monthly Applications
          </h2>
          <p className='text-xs text-muted mt-0.5'>
            Application activity over recent months
          </p>
        </div>
        <button
          className='px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-surface border border-border text-ink hover:bg-surface-subtle transition-colors'
          onClick={() => setBarChart(!barChart)}
          aria-label={`Display monthly applications in ${
            barChart ? 'Area Chart' : 'Bar Chart'
          }`}
        >
          Switch to {barChart ? 'Area Chart' : 'Bar Chart'}
        </button>
      </div>
      <div className='pt-6'>
        {barChart ? <BarChart data={data} /> : <AreaChart data={data} />}
      </div>
    </section>
  );
}
