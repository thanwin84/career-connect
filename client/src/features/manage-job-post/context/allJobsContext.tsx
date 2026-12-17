'use client';

import { createContext, useContext } from 'react';
import { GetUserJobsApiResponse, UserJobSearchParams } from '@/lib/types';

export type AllJobsContextValue = {
  data: GetUserJobsApiResponse;
  searchValues: UserJobSearchParams;
};

export const AllJobsContext = createContext<AllJobsContextValue | undefined>(
  undefined
);

export const useAllJobsContext = () => {
  const context = useContext(AllJobsContext);
  if (!context) {
    throw new Error('useAllJobsContext must be used within PostedJobs');
  }
  return context;
};
