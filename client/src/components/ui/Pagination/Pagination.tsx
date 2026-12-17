'use client';

import { HiChevronDoubleLeft, HiChevronDoubleRight } from 'react-icons/hi';
import PageButton from './PageButton';

type Props = {
  handlePageChange: (page: number) => void;
  totalPages: number;
  currentPage: number;
  className?: string;
  position?: 'center' | 'start' | 'end';
};

export default function Pagination({
  handlePageChange,
  totalPages,
  currentPage,
  className,
  position = 'center',
}: Props) {
  const positions = {
    center: 'justify-center',
    end: 'justify-end',
    start: 'justify-start',
  };

  const displayPageButtons = () => {
    const pageButtons = [];
    // first page
    pageButtons.push(
      <PageButton
        activePage={currentPage === 1}
        pageNumber={1}
        handlePageChange={handlePageChange}
        key={1}
      />
    );
    if (currentPage > 3) {
      pageButtons.push(
        <span className='font-bold px-4 py-2 bg-surface text-ink border border-border shadow-sm rounded-md'>
          ...
        </span>
      );
    }
    // before current page
    if (currentPage !== 1 && currentPage !== 2) {
      pageButtons.push(
        <PageButton
          activePage={false}
          pageNumber={currentPage - 1}
          handlePageChange={handlePageChange}
          key={2}
        />
      );
    }

    // current page
    if (currentPage !== 1 && currentPage !== totalPages) {
      pageButtons.push(
        <PageButton
          activePage={true}
          pageNumber={currentPage}
          handlePageChange={handlePageChange}
          key={3}
        />
      );
    }
    // before last page
    if (currentPage !== totalPages && currentPage !== totalPages - 1) {
      pageButtons.push(
        <PageButton
          activePage={false}
          pageNumber={currentPage + 1}
          handlePageChange={handlePageChange}
          key={4}
        />
      );
    }
    if (currentPage < totalPages - 2) {
      pageButtons.push(
        <span
          key='dot-2'
          className='font-bold px-4 py-2 bg-surface text-ink border border-border shadow-sm rounded-md'
        >
          ...
        </span>
      );
    }
    //last page

    pageButtons.push(
      <PageButton
        activePage={currentPage === totalPages}
        pageNumber={totalPages}
        handlePageChange={handlePageChange}
        key={5}
      />
    );
    return pageButtons;
  };

  return (
    <div
      aria-label='Pagination controls'
      className={`py-6 px-2 w-full flex ${className} ${positions[position]}`}
    >
      {currentPage > 1 && (
        <button
          className='px-4 py-2 text-ink bg-surface border border-border shadow-sm rounded-md flex gap-2 items-center hover:bg-zinc-900 hover:text-zinc-50 dark:hover:bg-zinc-100 dark:hover:text-zinc-900 transition-colors mr-4'
          onClick={() => {
            const pageNumber = currentPage - 1;
            handlePageChange(pageNumber);
          }}
          aria-label={`Go to previous page`}
        >
          <HiChevronDoubleLeft />
          Prev
        </button>
      )}
      <div className='flex gap-2'>{displayPageButtons()}</div>

      {currentPage !== totalPages && (
        <button
          className='ml-2 px-4 py-2 text-ink bg-surface border border-border shadow-sm rounded-md flex gap-2 my-auto items-center hover:bg-zinc-900 hover:text-zinc-50 dark:hover:bg-zinc-100 dark:hover:text-zinc-900 transition-colors'
          onClick={() => handlePageChange(currentPage + 1)}
          aria-label={`Go to next page`}
        >
          Next
          <HiChevronDoubleRight />
        </button>
      )}
    </div>
  );
}
