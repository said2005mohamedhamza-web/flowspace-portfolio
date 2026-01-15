
import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export const getNotifications = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const notifications = await prisma.notification.findMany({
            where: { userId: req.user!.id },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });

        const unreadCount = await prisma.notification.count({
            where: {
                userId: req.user!.id,
                isRead: false,
            }
        });

        res.status(200).json({
            status: 'success',
            data: {
                notifications,
                unreadCount,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const markRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;

        const notification = await prisma.notification.findUnique({ where: { id } });
        if (!notification) throw new AppError('Notification not found', 404);

        if (notification.userId !== req.user!.id) throw new AppError('Access denied', 403);

        const updated = await prisma.notification.update({
            where: { id },
            data: { isRead: true },
        });

        res.status(200).json({
            status: 'success',
            data: { notification: updated },
        });

    } catch (error) {
        next(error);
    }
};

export const markAllRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await prisma.notification.updateMany({
            where: {
                userId: req.user!.id,
                isRead: false,
            },
            data: { isRead: true },
        });

        res.status(200).json({
            status: 'success',
            message: 'All notifications marked as read',
        });
    } catch (error) {
        next(error);
    }
};
