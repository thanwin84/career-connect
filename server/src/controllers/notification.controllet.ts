import { prisma } from '../db/prisma';
import { Pagination } from '../types';
import { ApiResponse } from '../utils/ApiResponse';
import asyncHandler from '../utils/asyncHandler';
import { statusCodes } from '../constants';
import { formatNotificationResponse } from '../utils/format';

export const getAllNotification = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
  const skip = (page - 1) * limit;

  const [rows, total] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.notification.count({
      where: { userId: req.user.userId },
    }),
  ]);

  const notifications = rows.map(formatNotificationResponse);
  const pagination: Pagination = {
    totalItems: total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
  };
  res
    .status(statusCodes.OK)
    .json(new ApiResponse(statusCodes.OK, { notifications, pagination }));
});

export const getUnreadNotificationsCount = asyncHandler(async (req, res) => {
  const unreadCount = await prisma.notification.count({
    where: {
      userId: req.user.userId,
      status: 'unread',
    },
  });
  res
    .status(200)
    .json(
      new ApiResponse(
        statusCodes.OK,
        { unreadCount },
        'Unread notification count is fetched successfully'
      )
    );
});

export const markAsRead = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  await prisma.notification.updateMany({
    where: { userId, status: 'unread' },
    data: { status: 'read' },
  });

  res
    .status(statusCodes.OK)
    .json(
      new ApiResponse(
        statusCodes.OK,
        {},
        'Notification is marked as read successfully'
      )
    );
});
