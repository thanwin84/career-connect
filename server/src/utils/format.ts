const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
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
