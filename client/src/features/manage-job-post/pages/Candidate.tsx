'use client';

import { useState } from 'react';
import Search from '../components/candidates/Search';
import SearchIcon from '../components/candidates/SearchIIcon';
import { useSearchParams } from '@/lib/navigation';
import ResetButton from '../components/candidates/ResetButton';
import Actions from '../components/candidates/actions/Actions';
import CandidateContainer from '../components/candidates/CandidatesContainer';
import { useCandidateStore } from '@/lib/store';

export default function Candidate() {
  const [isSearchBarOpen, setIsSearchBarOpen] = useState(false);
  const [params, setParams] = useSearchParams();
  const candidateName = params.get('candidateName');
  const candidateStore = useCandidateStore();

  function toggleSearchBar() {
    setIsSearchBarOpen(!isSearchBarOpen);
  }

  function searchAction(form: FormData) {
    const search = form.get('candidateName');
    params.delete('page');
    if (search) {
      params.set('candidateName', search.toString());
      setParams(params);
    }
  }

  function reset() {
    params.delete('candidateName');
    params.delete('page');
    setParams(params);
  }

  return (
    <section className='space-y-4 w-full min-w-0'>
      <div className='flex items-center justify-between gap-4'>
        <div>
          <h2 className='font-display text-2xl font-bold tracking-tight text-ink'>
            Candidates
          </h2>
          <p className='text-sm text-muted'>
            Review applicants and update their hiring stage.
          </p>
        </div>
        {isSearchBarOpen ? (
          <Search
            action={searchAction}
            className='md:w-[50%]'
            closeSearchBar={toggleSearchBar}
          />
        ) : (
          <SearchIcon action={toggleSearchBar} />
        )}
      </div>

      {(candidateStore.selectedApplicantIds.length > 0 || candidateName) && (
        <div className='flex flex-wrap items-center gap-3'>
          {candidateStore.selectedApplicantIds.length > 0 && <Actions />}
          {candidateName && <ResetButton reset={reset} />}
        </div>
      )}

      <CandidateContainer />
    </section>
  );
}
