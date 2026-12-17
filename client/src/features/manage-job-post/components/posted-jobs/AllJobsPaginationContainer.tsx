'use client';

import { useLocation, useNavigate } from '@/lib/navigation';
import { useAllJobsContext } from '../../context/allJobsContext';
import { Pagination } from '@/components/ui';

export default function AllJobsPaginationContainer() {
  const { data } = useAllJobsContext();
  const pagination = data?.data?.pagination;
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  if (!pagination || pagination.totalPages <= 1) {
    return null;
  }

  function handlePageChange(pageNumber: number) {
    const query = new URLSearchParams(search);
    query.set('page', pageNumber.toString());
    const url = `${pathname}?${query}`;
    navigate(url);
  }

  return (
    <div>
      {pagination.totalItems > 1 && (
        <Pagination
          totalPages={pagination.totalPages}
          currentPage={pagination.currentPage}
          handlePageChange={handlePageChange}
          className='justify-end'
        />
      )}
    </div>
  );
}
