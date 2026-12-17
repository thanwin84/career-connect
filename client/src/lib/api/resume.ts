import { customFetch } from '@/utils';
import {
  BaseApiReponse,
  CreateResumePayload,
  GetResumeResponse,
  GetResumesResponse,
  UpdateResumePayload,
} from '@/lib/types';

export const getResumesRequest = (): Promise<GetResumesResponse> =>
  customFetch.get('/resumes');

export const getResumeByIdRequest = (
  resumeId: string
): Promise<GetResumeResponse> => customFetch.get(`/resumes/${resumeId}`);

export const createResumeRequest = (
  payload: CreateResumePayload
): Promise<GetResumeResponse> => customFetch.post('/resumes', payload);

export const updateResumeRequest = ({
  resumeId,
  data,
}: {
  resumeId: string;
  data: UpdateResumePayload;
}): Promise<GetResumeResponse> => customFetch.patch(`/resumes/${resumeId}`, data);

export const duplicateResumeRequest = (
  resumeId: string
): Promise<GetResumeResponse> =>
  customFetch.post(`/resumes/${resumeId}/duplicate`);

export const deleteResumeRequest = (
  resumeId: string
): Promise<BaseApiReponse<Record<string, never>>> =>
  customFetch.delete(`/resumes/${resumeId}`);

export const uploadResumePhotoRequest = ({
  resumeId,
  file,
}: {
  resumeId: string;
  file: Blob;
}): Promise<GetResumeResponse> => {
  const formData = new FormData();
  formData.append('photo', file, 'resume-photo.jpg');
  return customFetch.post(`/resumes/${resumeId}/photo`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const deleteResumePhotoRequest = (
  resumeId: string
): Promise<GetResumeResponse> =>
  customFetch.delete(`/resumes/${resumeId}/photo`);
