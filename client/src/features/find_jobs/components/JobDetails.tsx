'use client';

import { useState } from 'react';
import { useNavigate } from '@/lib/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LovedIcon, LoveIcon } from '@/assets/icons/Icons';
import { BackButton, Button } from '@/components/ui';
import RichTextContent from '@/components/ui/RichTextContent';
import { useCreateJobApplication } from '@/hooks/api';
import { fetchAppliedJobIdListRequest } from '@/lib/api';
import { useUserStore } from '@/lib/store/userStore';
import { Job } from '@/lib/types';
import { useFindJobsContext } from '../pages/FindJobs';
import ApplyWithResumeModal from './ApplyWithResumeModal';

type Props = {
  className?: string;
};

export default function JobDetails({ className }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useUserStore((s) => s.user);
  const { currentJobDetails, toggleOpenDetails } = useFindJobsContext();
  const [applyModalOpen, setApplyModalOpen] = useState(false);

  const {
    _id: jobId,
    company,
    position,
    description,
    jobType,
    jobLocation,
    salary,
    experianceLevel,
  } = currentJobDetails as Job;

  const loved = false;

  const { data: appliedIds = [] } = useQuery({
    queryKey: ['appliedJobIds'],
    queryFn: async () => {
      const res = await fetchAppliedJobIdListRequest();
      return res.data?.ids ?? [];
    },
    enabled: Boolean(user?._id),
  });

  const { createJobApplication, isPending } = useCreateJobApplication();
  const [justAppliedJobIds, setJustAppliedJobIds] = useState<string[]>([]);

  const isApplied =
    appliedIds.includes(jobId) || justAppliedJobIds.includes(jobId);

  const handleOpenApply = () => {
    if (!user?._id) {
      navigate('/login');
      return;
    }
    setApplyModalOpen(true);
  };

  const handleConfirmApply = async (resumeId?: string) => {
    try {
      await createJobApplication({
        jobId,
        ...(resumeId ? { resumeId } : {}),
      });
      setJustAppliedJobIds((prev) =>
        prev.includes(jobId) ? prev : [...prev, jobId]
      );
      queryClient.invalidateQueries({ queryKey: ['appliedJobIds'] });
      setApplyModalOpen(false);
    } catch {
      // Error toast is handled inside useCreateJobApplication
    }
  };

  return (
    <section
      className={`px-4 py-6 w-full min-h-screen bg-white dark:bg-stone-900 ${className}`}
    >
      <BackButton onClick={toggleOpenDetails} />
      <div className='space-y-2 py-2 justify-center text-center border-b border-gray-300 dark:border-gray-500'>
        <div className='mx-auto bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 p-4 rounded-lg w-16'>
          {company.name.substring(0, 1).toUpperCase()}
        </div>
        <h2 className='text-xl font-medium text-gray-700 dark:text-slate-200'>
          {position}
        </h2>
        <h4 className='text-ink font-semibold'>{company.name}</h4>
      </div>
      <div className='grid grid-cols-2 gap-2 px-4 py-4 border-b border-gray-300 dark:border-gray-500'>
        <JobInfo title='Job Type' description={jobType} />
        <JobInfo title='Experiance' description={experianceLevel} />
        <JobInfo
          title='Location'
          description={`${jobLocation.city}, ${jobLocation.country}`}
        />
        <JobInfo
          title='Salary'
          description={`$ ${salary.min} - ${salary.max}`}
        />
      </div>
      <DetailsInfo description={description} />
      <div className='flex gap-6 justify-center mt-4'>
        {isApplied ? (
          <span className='px-6 py-2 rounded-lg border border-emerald-500/40 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-semibold text-sm'>
            Applied
          </span>
        ) : (
          <Button
            category='success'
            classname=''
            type='button'
            onClick={handleOpenApply}
            loading={isPending}
          >
            Apply Now
          </Button>
        )}

        <span className='text-2xl text-red-500 my-auto'>
          {loved ? <LovedIcon /> : <LoveIcon />}
        </span>
      </div>

      <ApplyWithResumeModal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        job={currentJobDetails as Job}
        isSubmitting={isPending}
        onConfirmApply={handleConfirmApply}
      />
    </section>
  );
}

type JobInfoType = {
  title: string;
  description: string;
};

function JobInfo({ title, description }: JobInfoType) {
  return (
    <div className='flex flex-col gap-1'>
      <span className='text-gray-500 dark:text-gray-400'>{title}</span>
      <span className='text-slate-900 dark:text-slate-200 font-semibold'>
        {description}
      </span>
    </div>
  );
}

function DetailsInfo({ description }: { description?: string }) {
  return (
    <div className='p-4 border-b border-border'>
      <h2 className='text-ink font-semibold mb-2'>Description</h2>
      <RichTextContent html={description} />
    </div>
  );
}
