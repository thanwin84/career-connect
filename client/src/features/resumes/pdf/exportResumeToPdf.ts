import './ensurePdfPolyfills';
import { createElement, ReactElement } from 'react';
import type { DocumentProps } from '@react-pdf/renderer';
import {
  RenderableResume,
  sanitizePdfFilename,
} from '@/features/resumes/utils/resumeHelpers';
import { ensurePdfPolyfills } from './ensurePdfPolyfills';

const blobToDataUrl = (blob: Blob): Promise<string | null> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () =>
      resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });

/**
 * Converts WebP or other non-JPEG/PNG image blobs into a JPEG Data URL via canvas
 * because @react-pdf/renderer only supports JPEG and PNG images.
 */
const convertBlobToJpegDataUrl = async (blob: Blob): Promise<string | null> => {
  if (typeof document === 'undefined') return null;
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = objectUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width || 300;
    canvas.height = img.naturalHeight || img.height || 300;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.92);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

/**
 * Fetches an external photo URL (e.g. Cloudinary) and converts it into a
 * JPEG/PNG Data URL so @react-pdf/renderer embeds it reliably without CORS/format errors.
 */
const resolveImageToDataUrl = async (
  url?: string | null
): Promise<string | null> => {
  if (!url) return null;
  if (
    url.startsWith('data:image/jpeg') ||
    url.startsWith('data:image/jpg') ||
    url.startsWith('data:image/png')
  ) {
    return url;
  }

  try {
    const safeUrl = url.replace(/^http:\/\//i, 'https://');
    const response = await fetch(safeUrl, { mode: 'cors' });
    if (!response.ok) return null;
    const blob = await response.blob();
    const mime = (blob.type || '').toLowerCase();

    if (mime === 'image/jpeg' || mime === 'image/jpg' || mime === 'image/png') {
      return await blobToDataUrl(blob);
    }

    return await convertBlobToJpegDataUrl(blob);
  } catch {
    return null;
  }
};

export const exportResumeToPdf = async (
  resume: RenderableResume
): Promise<void> => {
  ensurePdfPolyfills();

  const resolvedPhotoSrc = resume.themeConfig.showPhoto
    ? await resolveImageToDataUrl(resume.photoUrl)
    : null;

  const [{ pdf }, templateMod] = await Promise.all([
    import('@react-pdf/renderer'),
    resume.templateId === 'modern_pro'
      ? import('./ModernProPdf')
      : resume.templateId === 'ats_friendly'
        ? import('./AtsFriendlyPdf')
        : import('./TraditionalBdPdf'),
  ]);

  const PdfComponent = templateMod.default;

  const docElement = createElement(PdfComponent, {
    resume,
    resolvedPhotoSrc,
  }) as unknown as ReactElement<DocumentProps>;

  const blob = await pdf(docElement).toBlob();

  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = sanitizePdfFilename(
    resume.content.personalInfo.fullName,
    resume.title
  );
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();

  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  }, 4000);
};
