export type PixelCropArea = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });

/**
 * Renders the selected crop area onto an HTML5 canvas and returns a compressed JPEG Blob
 * ready to upload to Cloudinary.
 */
export const createCroppedImageBlob = async (
  imageSrc: string,
  pixelCrop: PixelCropArea,
  maxDimension = 600
): Promise<Blob> => {
  const image = await loadImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Could not initialize canvas context for cropping');
  }

  const scale = Math.min(
    1,
    maxDimension / Math.max(pixelCrop.width, pixelCrop.height)
  );
  const outputWidth = Math.max(1, Math.round(pixelCrop.width * scale));
  const outputHeight = Math.max(1, Math.round(pixelCrop.height * scale));

  canvas.width = outputWidth;
  canvas.height = outputHeight;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outputWidth, outputHeight);

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    outputWidth,
    outputHeight
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to generate cropped image'));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      0.92
    );
  });
};
