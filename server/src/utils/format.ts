const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const formatMonth = (month: number) => {
  return `${months[month]}`;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export const formatUserResponse = (user: any) => {
  if (!user) return user;

  const {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    password: _password,
    roles,
    avatarUrl,
    avatarPublicId,
    coverPhotoUrl,
    coverPhotoPublicId,
    worksAt,
    educationRecords,
    ...rest
  } = user;

  const formattedRoles = Array.isArray(roles)
    ? roles
        .map((ur: any) => ur?.role ?? ur)
        .filter(Boolean)
        .map((r: any) => ({
          ...r,
          _id: r.id ?? r._id,
        }))
    : Array.isArray(user.role)
      ? user.role
      : [];

  const formattedCompany = worksAt
    ? { ...worksAt, _id: worksAt.id ?? worksAt._id }
    : undefined;

  return {
    ...rest,
    _id: user.id ?? user._id,
    role: formattedRoles,
    avatar: avatarUrl
      ? { url: avatarUrl, publicId: avatarPublicId || '' }
      : user.avatar,
    coverPhoto: coverPhotoUrl
      ? { url: coverPhotoUrl, publicId: coverPhotoPublicId || '' }
      : user.coverPhoto,
    worksAt: formattedCompany ?? null,
    company: formattedCompany,
    educationRecords: Array.isArray(educationRecords)
      ? educationRecords.map((rec: any) => ({
          ...rec,
          _id: rec.id ?? rec._id,
        }))
      : [],
  };
};

export const toPrismaJobType = (jobType?: string) => {
  if (!jobType) return undefined;
  if (jobType === 'full-time') return 'full_time' as const;
  if (jobType === 'part-time') return 'part_time' as const;
  return jobType as
    | 'full_time'
    | 'part_time'
    | 'internship'
    | 'remote'
    | 'hybrid'
    | 'all';
};

export const fromPrismaJobType = (jobType?: string) => {
  if (!jobType) return jobType;
  if (jobType === 'full_time') return 'full-time';
  if (jobType === 'part_time') return 'part-time';
  return jobType;
};

export const formatCompanyResponse = (company: any) => {
  if (!company) return company;
  const { roles, employees, ...rest } = company;
  return {
    ...rest,
    _id: company.id ?? company._id,
    adminID: company.adminId ?? company.adminID,
    role: Array.isArray(roles)
      ? roles.map((r: any) => r?.roleId ?? r?.role?.id ?? r)
      : company.role ?? [],
    employees: Array.isArray(employees)
      ? employees.map((e: any) => e?.id ?? e?._id ?? e)
      : [],
  };
};

export const formatJobResponse = (job: any) => {
  if (!job) return job;
  const { salaryMin, salaryMax, createdBy, company, jobType, ...rest } = job;
  return {
    ...rest,
    _id: job.id ?? job._id,
    jobType: fromPrismaJobType(jobType),
    salary: {
      min: salaryMin ?? job.salary?.min ?? 0,
      max: salaryMax ?? job.salary?.max ?? 0,
    },
    company: company ? formatCompanyResponse(company) : undefined,
    createdBy: createdBy
      ? {
          _id: createdBy.id ?? createdBy._id,
          id: createdBy.id ?? createdBy._id,
          firstName: createdBy.firstName,
          lastName: createdBy.lastName,
          email: createdBy.email,
          avatar: createdBy.avatarUrl
            ? {
                url: createdBy.avatarUrl,
                publicId: createdBy.avatarPublicId || '',
              }
            : createdBy.avatar,
        }
      : job.createdById,
  };
};

export const formatJobApplicationResponse = (application: any) => {
  if (!application) return application;
  const { candidate, job, statusHistory, ...rest } = application;
  const recruiter = job?.createdBy
    ? {
        _id: job.createdBy.id ?? job.createdBy._id,
        id: job.createdBy.id ?? job.createdBy._id,
        firstName: job.createdBy.firstName,
        lastName: job.createdBy.lastName,
        avatar: job.createdBy.avatarUrl
          ? {
              url: job.createdBy.avatarUrl,
              publicId: job.createdBy.avatarPublicId || '',
            }
          : job.createdBy.avatar,
      }
    : undefined;

  return {
    ...rest,
    _id: application.id ?? application._id,
    candidate: candidate
      ? {
          _id: candidate.id ?? candidate._id,
          id: candidate.id ?? candidate._id,
          firstName: candidate.firstName,
          lastName: candidate.lastName,
          avatar: candidate.avatarUrl
            ? {
                url: candidate.avatarUrl,
                publicId: candidate.avatarPublicId || '',
              }
            : candidate.avatar,
        }
      : undefined,
    job: job ? formatJobResponse(job) : undefined,
    company: job?.company?.name ?? undefined,
    recruiter,
    statusHistory: Array.isArray(statusHistory)
      ? statusHistory.map((h: any) => ({
          ...h,
          _id: h.id ?? h._id,
          updatedBy: h.updatedBy
            ? {
                _id: h.updatedBy.id ?? h.updatedBy._id,
                id: h.updatedBy.id ?? h.updatedBy._id,
                firstName: h.updatedBy.firstName,
                lastName: h.updatedBy.lastName,
                email: h.updatedBy.email,
              }
            : h.updatedById,
        }))
      : [],
  };
};

export const formatNotificationResponse = (notification: any) => {
  if (!notification) return notification;
  return {
    ...notification,
    _id: notification.id ?? notification._id,
  };
};

export const formatResumeResponse = (resume: any) => {
  if (!resume) return resume;
  return {
    ...resume,
    _id: resume.id ?? resume._id,
  };
};
