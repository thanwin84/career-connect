'use client';

import { useMemo, useState } from 'react';
import { FiArrowLeft, FiCheck, FiSearch } from 'react-icons/fi';
import { countries } from '@/lib/constants/constant';

type Country = {
  name: string;
  code: string;
};

type Props = {
  onSelect: (item: Country) => void;
  selectedCountry: Country | null;
  handleBackClick: () => void;
};

export default function SelectCountry({
  onSelect,
  selectedCountry,
  handleBackClick,
}: Props) {
  const [query, setQuery] = useState('');

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="bg-surface border border-border p-6 rounded-2xl shadow-2xl">
      <div className="flex items-center gap-2.5 pr-6 pb-3 border-b border-border">
        <button
          type="button"
          onClick={handleBackClick}
          aria-label="Back"
          className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" />
        </button>
        <h4 className="text-base font-semibold text-ink">Select Country</h4>
      </div>

      <div className="relative mt-3 mb-3">
        <FiSearch className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search country or dial code..."
          autoFocus
          className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-border bg-surface text-sm text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-zinc-400"
        />
      </div>

      <ul className="h-72 overflow-y-auto border border-border rounded-xl divide-y divide-border/60">
        {filteredCountries.length === 0 ? (
          <li className="py-8 text-center text-xs text-muted">
            No countries match &ldquo;{query}&rdquo;
          </li>
        ) : (
          filteredCountries.map((item) => {
            const isSelected = item.name === selectedCountry?.name;
            return (
              <li key={`${item.name}-${item.code}`}>
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between text-sm text-left transition-colors ${
                    isSelected
                      ? 'bg-surface-subtle font-semibold text-ink'
                      : 'text-ink hover:bg-surface-subtle/60'
                  }`}
                >
                  <span>
                    {item.name}{' '}
                    <span className="text-muted font-normal">({item.code})</span>
                  </span>
                  {isSelected && <FiCheck className="w-4 h-4 text-ink shrink-0" />}
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
