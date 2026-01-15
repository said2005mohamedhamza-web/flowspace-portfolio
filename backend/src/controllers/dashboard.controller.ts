import { Request, Response, NextFunction } from 'express';
import { PrismaClient, TaskStatus } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export const getDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id;

        // 1. Get Task Counts by Status
        // We want all tasks assigned to the user
        const tasks = await prisma.task.findMany({
            where: {
                assigneeId: userId
            },
            select: {
                status: true,
                dueDate: true
            }
        });

        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.status === TaskStatus.DONE).length;
        const inProgressTasks = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS || t.status === TaskStatus.IN_REVIEW).length; // Group In Progress & Review

        // 2. Calculate Overdue
        // Overdue = Due date passed AND not done
        const now = new Date();
        const overdueTasks = tasks.filter(t => {
            if (!t.dueDate) return false;
            return new Date(t.dueDate) < now && t.status !== TaskStatus.DONE && t.status !== TaskStatus.CANCELLED;
        }).length;

        // 3. Recent Activity (Last 5 tasks updated or created)
        const recentTasks = await prisma.task.findMany({
            where: {
                assigneeId: userId
            },
            take: 5,
            orderBy: {
                updatedAt: 'desc'
            },
            include: {
                project: {
                    select: { name: true, color: true }
                }
            }
        });

        // 4. Project Progress (Simple metric: Projects user is part of)
        // For now, let's just return a placeholder or real project count
        const projectsCount = await prisma.project.count({
            where: {
                workspace: {
                    members: {
                        some: { userId }
                    }
                }
            }
        });

        res.status(200).json({
            status: 'success',
            data: {
                stats: {
                    totalTasks,
                    completedTasks,
                    inProgressTasks,
                    overdueTasks,
                    activeProjects: projectsCount
                },
                recentTasks
            }
        });

    } catch (error) {
        next(error);
    }
};
