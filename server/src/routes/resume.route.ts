import { Router } from 'express';
import {
  createResume,
  deleteResume,
  deleteResumePhoto,
  duplicateResume,
  getMyResumes,
  getResumeById,
  importResume,
  updateResume,
  uploadResumePhoto,
} from '../controllers/resume.controller';
import { authenticateUser } from '../middleware/auth.middleware';
import {
  uploadResumeDocument,
  uploadResumePhoto as uploadResumePhotoMiddleware,
} from '../middleware/multer.middleware';

const resumeRouter = Router();

resumeRouter.use(authenticateUser);

resumeRouter.route('/').get(getMyResumes).post(createResume);

resumeRouter
  .route('/import')
  .post(uploadResumeDocument.single('file'), importResume);

resumeRouter
  .route('/:resumeId')
  .get(getResumeById)
  .patch(updateResume)
  .delete(deleteResume);

resumeRouter.route('/:resumeId/duplicate').post(duplicateResume);

resumeRouter
  .route('/:resumeId/photo')
  .post(uploadResumePhotoMiddleware.single('photo'), uploadResumePhoto)
  .delete(deleteResumePhoto);

export default resumeRouter;
