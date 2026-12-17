'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import {
  createResumeRequest,
  deleteResumePhotoRequest,
  deleteResumeRequest,
  duplicateResumeRequest,
  getResumeByIdRequest,
  getResumesRequest,
  importResumeRequest,
  updateResumeRequest,
  uploadResumePhotoRequest,
} from '@/lib/api/resume';
import {
  CreateResumePayload,
  ImportResumePayload,
  UpdateResumePayload,
} from '@/lib/types';

export const RESUMES_QUERY_KEY = ['resumes'] as const;
export const resumeQueryKey = (resumeId: string) =>
  ['resumes', resumeId] as const;

const extractErrorMessage = (error: unknown, fallback: string) => {
  const err = error as { response?: { data?: { message?: string } } };
  return err?.response?.data?.message || fallback;
};

export const useGetResumes = (enabled = true) => {
  return useQuery({
    queryKey: RESUMES_QUERY_KEY,
    queryFn: async () => {
      const res = await getResumesRequest();
      return res.data.resumes;
    },
    enabled,
  });
};

export const useGetResume = (resumeId?: string) => {
  return useQuery({
    queryKey: resumeQueryKey(resumeId ?? ''),
    queryFn: async () => {
      const res = await getResumeByIdRequest(resumeId as string);
      return res.data.resume;
    },
    enabled: Boolean(resumeId),
  });
};

export const useCreateResume = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateResumePayload) => createResumeRequest(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: RESUMES_QUERY_KEY });
      queryClient.setQueryData(
        resumeQueryKey(res.data.resume.id),
        res.data.resume
      );
      toast.success('Resume created successfully');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Failed to create resume'));
    },
  });
};

export const useUpdateResume = (options?: { silent?: boolean }) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      resumeId,
      data,
    }: {
      resumeId: string;
      data: UpdateResumePayload;
    }) => updateResumeRequest({ resumeId, data }),
    onSuccess: (res) => {
      queryClient.setQueryData(
        resumeQueryKey(res.data.resume.id),
        res.data.resume
      );
      queryClient.invalidateQueries({ queryKey: RESUMES_QUERY_KEY });
      if (!options?.silent) {
        toast.success('Resume saved');
      }
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Failed to save resume'));
    },
  });
};

export const useDuplicateResume = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resumeId: string) => duplicateResumeRequest(resumeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUMES_QUERY_KEY });
      toast.success('Resume duplicated');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Failed to duplicate resume'));
    },
  });
};

export const useDeleteResume = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resumeId: string) => deleteResumeRequest(resumeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUMES_QUERY_KEY });
      toast.success('Resume deleted');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Failed to delete resume'));
    },
  });
};

export const useUploadResumePhoto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ resumeId, file }: { resumeId: string; file: Blob }) =>
      uploadResumePhotoRequest({ resumeId, file }),
    onSuccess: (res) => {
      queryClient.setQueryData(
        resumeQueryKey(res.data.resume.id),
        res.data.resume
      );
      queryClient.invalidateQueries({ queryKey: RESUMES_QUERY_KEY });
      toast.success('Profile photo updated');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Failed to upload photo'));
    },
  });
};

export const useDeleteResumePhoto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resumeId: string) => deleteResumePhotoRequest(resumeId),
    onSuccess: (res) => {
      queryClient.setQueryData(
        resumeQueryKey(res.data.resume.id),
        res.data.resume
      );
      queryClient.invalidateQueries({ queryKey: RESUMES_QUERY_KEY });
      toast.success('Profile photo removed');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Failed to remove photo'));
    },
  });
};

export const useImportResume = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ImportResumePayload) => importResumeRequest(payload),
    onSuccess: (res) => {
      const { resume, parseSummary } = res.data;
      queryClient.invalidateQueries({ queryKey: RESUMES_QUERY_KEY });
      queryClient.setQueryData(resumeQueryKey(resume.id), resume);

      const count = parseSummary.extractedSections.length;
      if (count > 0) {
        toast.success(
          `Resume imported (${count} ${count === 1 ? 'section' : 'sections'} extracted). Review and edit below.`
        );
      } else {
        toast.info(
          'Resume imported with limited text. Please review and complete your details.'
        );
      }
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Failed to import resume'));
    },
  });
};
