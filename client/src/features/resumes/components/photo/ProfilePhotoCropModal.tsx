'use client';

import { ChangeEvent, useCallback, useEffect, useState } from 'react';
import Cropper, { Area } from 'react-easy-crop';
import { FiUpload, FiUser, FiX, FiZoomIn, FiZoomOut } from 'react-icons/fi';
import { toast } from 'react-toastify';
import {
  createCroppedImageBlob,
  PixelCropArea,
} from '@/features/resumes/utils/cropImage';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSaveCroppedBlob: (blob: Blob) => Promise<void>;
  existingPhotoUrl?: string | null;
  profileAvatarUrl?: string | null;
  defaultAspect?: 'passport' | 'square';
  isUploading?: boolean;
};

const ASPECT_PRESETS = {
  passport: { label: 'Passport (35:45)', ratio: 35 / 45 },
  square: { label: 'Square (1:1)', ratio: 1 },
} as const;

export default function ProfilePhotoCropModal({
  isOpen,
  onClose,
  onSaveCroppedBlob,
  existingPhotoUrl,
  profileAvatarUrl,
  defaultAspect = 'passport',
  isUploading = false,
}: Props) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspectKey, setAspectKey] = useState<'passport' | 'square'>(
    defaultAspect
  );
  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<PixelCropArea | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setImageSrc(existingPhotoUrl || null);
      setAspectKey(defaultAspect);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    }
  }, [isOpen, existingPhotoUrl, defaultAspect]);

  const onCropComplete = useCallback(
    (_croppedArea: Area, pixels: Area) => {
      setCroppedAreaPixels(pixels);
    },
    []
  );

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a JPEG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Please select an image smaller than 8 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageSrc(reader.result);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUseProfileAvatar = () => {
    if (!profileAvatarUrl) return;
    setImageSrc(profileAvatarUrl);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  };

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) {
      toast.error('Please upload an image first.');
      return;
    }
    try {
      setIsProcessing(true);
      const blob = await createCroppedImageBlob(imageSrc, croppedAreaPixels);
      await onSaveCroppedBlob(blob);
      onClose();
    } catch {
      toast.error(
        'Could not process image. If using an external URL, try uploading the file directly.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const busy = isUploading || isProcessing;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h2 className="text-base font-semibold text-ink">
              Profile Photograph
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Upload, drag to reposition, and crop your resume photo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-subtle"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Upload & Profile Import Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 cursor-pointer transition-opacity">
              <FiUpload className="w-3.5 h-3.5" />
              {imageSrc ? 'Choose Different Photo' : 'Upload Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {profileAvatarUrl && (
              <button
                type="button"
                onClick={handleUseProfileAvatar}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-border text-ink hover:bg-surface-subtle transition-colors"
              >
                <FiUser className="w-3.5 h-3.5" />
                Use Profile Avatar
              </button>
            )}
          </div>

          {/* Crop Area */}
          {imageSrc ? (
            <>
              <div className="relative w-full h-72 rounded-xl overflow-hidden bg-zinc-950 border border-border">
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={ASPECT_PRESETS[aspectKey].ratio}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                  showGrid
                />
              </div>

              {/* Aspect Ratio & Zoom Controls */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted">
                    Crop Aspect
                  </span>
                  <div className="flex gap-1.5">
                    {(
                      Object.entries(ASPECT_PRESETS) as [
                        'passport' | 'square',
                        { label: string; ratio: number },
                      ][]
                    ).map(([key, preset]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setAspectKey(key)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                          aspectKey === key
                            ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 border-transparent'
                            : 'border-border text-muted hover:text-ink'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <FiZoomOut className="w-4 h-4 text-muted shrink-0" />
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    aria-label="Zoom"
                    className="flex-1 accent-zinc-900 dark:accent-zinc-100"
                  />
                  <FiZoomIn className="w-4 h-4 text-muted shrink-0" />
                </div>
              </div>
            </>
          ) : (
            <label className="flex flex-col items-center justify-center h-60 rounded-xl border-2 border-dashed border-border bg-surface-subtle/40 hover:bg-surface-subtle cursor-pointer transition-colors px-6 text-center">
              <FiUpload className="w-8 h-8 text-muted mb-2" />
              <span className="text-sm font-medium text-ink">
                Click to select a portrait photo
              </span>
              <span className="text-xs text-muted mt-1">
                JPG, PNG, or WebP · Passport or Square crop supported
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-border bg-surface-subtle/30">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium border border-border text-ink hover:bg-surface-subtle"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!imageSrc || busy}
            onClick={handleSave}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50"
          >
            {busy ? 'Uploading...' : 'Apply & Save Photo'}
          </button>
        </div>
      </div>
    </div>
  );
}
