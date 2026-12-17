'use client';

import { ChangeEvent } from 'react';
import { useFormContext } from 'react-hook-form';
import { CiCamera } from 'react-icons/ci';
import { IoPersonOutline } from 'react-icons/io5';

type Props = {
  className?: string;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  imgPreviewUrl?: string;
};

export default function ProfilePhotoUploader({
  onFileChange,
  imgPreviewUrl,
}: Props) {
  const { register } = useFormContext();
  return (
    <div className="h-24 w-24 rounded-full relative mx-auto mb-6">
      <div className="flex h-full w-full rounded-full bg-surface-subtle border border-border justify-center overflow-hidden">
        {imgPreviewUrl ? (
          <img
            className="w-full h-full object-cover rounded-full"
            src={imgPreviewUrl}
            alt="Profile preview"
          />
        ) : (
          <IoPersonOutline size={28} className="my-auto text-muted" />
        )}
      </div>
      <label
        className="rounded-full self-center cursor-pointer"
        htmlFor="profile"
      >
        <input
          id="profile"
          className="hidden"
          type="file"
          {...register('avatar')}
          name="avatar"
          onChange={onFileChange}
          accept="image/*"
        />
        <div className="bg-surface border border-border hover:border-primary shadow-sm p-1.5 rounded-full absolute bottom-0 right-0 transition-colors">
          <CiCamera className="text-ink" size={20} />
        </div>
      </label>
    </div>
  );
}
