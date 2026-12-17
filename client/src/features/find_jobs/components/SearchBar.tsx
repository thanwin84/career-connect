'use client';

import { FormEvent } from 'react';
import { SearchIcon, LocationIcon } from '@/assets/icons/Icons';
import { InputWithIcon, Button } from '@/components/ui';
import { useLocation, useNavigate } from '@/lib/navigation';

type Props = {
  className?: string;
  defaultSearch?: string;
  defaultLocation?: string;
  action?: (e: FormEvent<HTMLFormElement>) => void;
};

export default function SearchBar({
  className,
  defaultSearch,
  defaultLocation,
  action,
}: Props) {
  const navigate = useNavigate();
  const { search } = useLocation();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (action) {
      action(e);
      return;
    }
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const params = new URLSearchParams(search);
    const query = ((formData.get('search') as string) || '').trim();
    const loc = ((formData.get('location') as string) || '').trim();

    params.delete('search');
    params.delete('location');
    params.delete('page');
    if (query) params.set('search', query);
    if (loc) params.set('location', loc);

    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : '/jobs');
  };

  return (
    <form
      className={`lg:flex items-center px-4 py-4 rounded-xl bg-surface border border-border shadow-sm ${className ?? ''}`}
      onSubmit={handleSubmit}
    >
      <div className='w-full flex flex-col lg:flex-row gap-3 px-2 py-2'>
        <InputWithIcon
          name='search'
          icon={<SearchIcon />}
          placeholder='Enter job title, company name'
          type='search'
          defaultValue={defaultSearch}
        />
        <InputWithIcon
          name='location'
          icon={<LocationIcon />}
          placeholder='Enter country or city name'
          type='search'
          defaultValue={defaultLocation}
        />
      </div>
      <div className='my-auto flex justify-end px-2 py-2 lg:py-0'>
        <Button
          type='submit'
          classname='w-full lg:w-auto font-semibold rounded-lg'
        >
          Search
        </Button>
      </div>
    </form>
  );
}
