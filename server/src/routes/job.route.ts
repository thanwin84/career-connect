import { Router } from 'express';
import {
  getAllJobsCreatedByUser,
  createJob,
  getJob,
  updateJob,
  deleteJob,
  getJobs,
  matchJobsByResume,
  explainJobFit,
} from '../controllers/job.controller';
import { authenticateUser } from '../middleware/auth.middleware';
import { authorize } from '../middleware/authorize.middleware';
import { permissions } from '../constants/permissions';

const jobRouter = Router();

jobRouter.route('/all-jobs').get(getJobs);
jobRouter
  .route('/match-resume/:resumeId')
  .get(authenticateUser, matchJobsByResume);

jobRouter
  .route('/')
  .get(authenticateUser, getAllJobsCreatedByUser)
  .post(authenticateUser, authorize(permissions.JOB_CREATE), createJob);

jobRouter
  .route('/:id/fit-explanation')
  .post(authenticateUser, explainJobFit);

jobRouter
  .route('/:id')
  .get(getJob)
  .patch(authenticateUser, updateJob)
  .delete(authenticateUser, deleteJob);

export default jobRouter;
