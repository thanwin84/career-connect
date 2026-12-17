'use client';

type Props = {
  pageNumber: number;
  activePage: boolean;
  handlePageChange: (pageNumber: number) => void;
};
export default function PageButton({
  pageNumber,
  activePage,
  handlePageChange,
}: Props) {
  const pageBtnStyle =
    'px-4 py-2 bg-surface text-ink shadow-sm rounded-md border border-border hover:bg-zinc-900 hover:text-zinc-50 dark:hover:bg-zinc-100 dark:hover:text-zinc-900 transition-colors';
  const activePageBtnStyle =
    'px-4 py-2 rounded-md bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-semibold';
  return (
    <button
      className={activePage ? activePageBtnStyle : pageBtnStyle}
      key={pageNumber}
      onClick={() => handlePageChange(pageNumber)}
      aria-label={`Go to ${pageNumber}`}
    >
      {pageNumber}
    </button>
  );
}
