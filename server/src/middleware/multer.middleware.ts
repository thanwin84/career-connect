import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { BadRequestError } from '../errors/customErrors';

const uploadDir = path.resolve(process.cwd(), 'public/uploads');

const ensureUploadDir = () => {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
};

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    ensureUploadDir();
    cb(null, uploadDir);
  },
  filename: function (_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeBase = path
      .basename(file.originalname || 'upload', ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safeBase}${ext}`);
  },
});

const upload = multer({
  storage,
});

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const uploadResumePhoto = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      cb(
        new BadRequestError(
          'Only JPEG, PNG, and WebP images are allowed for resume photos'
        )
      );
      return;
    }
    cb(null, true);
  },
});

const ALLOWED_RESUME_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const ALLOWED_RESUME_EXTENSIONS = new Set(['.pdf', '.docx']);

export const uploadResumeDocument = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const validMime = ALLOWED_RESUME_MIME_TYPES.has(file.mimetype);
    const validExt = ALLOWED_RESUME_EXTENSIONS.has(ext);
    if (!validMime && !validExt) {
      cb(
        new BadRequestError(
          'Only PDF (.pdf) and Word (.docx) resume files are supported'
        )
      );
      return;
    }
    cb(null, true);
  },
});

export default upload;
