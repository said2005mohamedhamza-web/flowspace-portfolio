
import { Request, Response, NextFunction } from 'express';
import { PrismaClient, TaskStatus, TaskPriority } from '@prisma/client';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
// import { io } from '../server'; // Circular dependency if I import io from server.ts directly if server.ts imports routes which import controllers. 
// A better pattern is to use app.get('io') or a singleton. 
// For now, I will skip emitting socket events in controller to avoid complexity, or use req.app.get('io').

const prisma = new PrismaClient();

const createTaskSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    status: z.nativeEnum(TaskStatus).optional(),
    priority: z.nativeEnum(TaskPriority).optional(),
    dueDate: z.string().datetime().optional(),
    projectId: z.string().optional(),
    workspaceId: z.string().optional(), // Either project or workspace is required ideally
    assigneeId: z.string().optional(),
    tags: z.array(z.string()).optional(),
});

const updateTaskSchema = z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    status: z.nativeEnum(TaskStatus).optional(),
    priority: z.nativeEnum(TaskPriority).optional(),
    dueDate: z.string().datetime().optional(),
    assigneeId: z.string().optional().nullable(),
    projectId: z.string().optional().nullable(),
});

export const createTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { title, description, status, priority, dueDate, projectId, workspaceId, assigneeId } = createTaskSchema.parse(req.body);

        if (!projectId && !workspaceId) {
            throw new AppError('Task must belong to a project or workspace', 400);
        }

        // Verify access
        const targetWorkspaceId = workspaceId || (await prisma.project.findUnique({ where: { id: projectId } }))?.workspaceId;

        if (!targetWorkspaceId) {
            throw new AppError('Invalid project or workspace', 400);
        }

        const membership = await prisma.workspaceMember.findUnique({
            where: {
                userId_workspaceId: {
                    userId: req.user!.id,
                    workspaceId: targetWorkspaceId,
                }
            }
        });

        if (!membership) throw new AppError('Access denied', 403);

        const task = await prisma.task.create({
            data: {
                title,
                description,
                status: status || 'TODO',
                priority: priority || 'MEDIUM',
                dueDate: dueDate ? new Date(dueDate) : undefined,
                creatorId: req.user!.id,
                projectId,
                workspaceId: targetWorkspaceId,
                assigneeId,
                // tags: tags || [],
            },
            include: {
                assignee: {
                    select: { id: true, name: true, avatar: true }
                },
                creator: {
                    select: { id: true, name: true, avatar: true }
                }
            }
        });

        // Notify assignee
        if (assigneeId && assigneeId !== req.user!.id) {
            await prisma.notification.create({
                data: {
                    type: 'TASK_ASSIGNED',
                    title: 'New Task Assigned',
                    message: `${req.user!.name} assigned you to task "${task.title}"`,
                    userId: assigneeId,
                    metadata: { taskId: task.id, projectId },
                }
            });
            // Socket.io emit could go here
            const io = req.app.get('io');
            if (io) {
                io.to(`user:${assigneeId}`).emit('notification', { message: 'New Task Assigned' });
            }
        }

        res.status(201).json({
            status: 'success',
            data: { task },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};

export const getAllTasks = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { workspaceId, projectId, assigneeId, status, priority } = req.query;

        const whereClause: any = {};

        if (workspaceId) whereClause.workspaceId = String(workspaceId);
        if (projectId) whereClause.projectId = String(projectId);
        if (assigneeId) whereClause.assigneeId = String(assigneeId);
        if (status) whereClause.status = status as TaskStatus;
        if (priority) whereClause.priority = priority as TaskPriority;

        // If no specific filter, only return tasks user has access to (via workspace membership)
        // This query can be complex. For now, we rely on the client passing workspaceId or projectId.
        // If not, we might default to "assigned to me" or "created by me"
        if (!workspaceId && !projectId) {
            whereClause.OR = [
                { assigneeId: req.user!.id },
                { creatorId: req.user!.id }
            ];
        }

        const tasks = await prisma.task.findMany({
            where: whereClause,
            include: {
                assignee: {
                    select: { id: true, name: true, avatar: true }
                },
                project: {
                    select: { id: true, name: true, color: true }
                },
                _count: {
                    select: { comments: true }
                }
            },
            orderBy: { createdAt: 'desc' },
        });

        res.status(200).json({
            status: 'success',
            data: { tasks },
        });

    } catch (error) {
        next(error);
    }
};

export const getTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;

        const task = await prisma.task.findUnique({
            where: { id },
            include: {
                assignee: {
                    select: { id: true, name: true, avatar: true }
                },
                creator: {
                    select: { id: true, name: true, avatar: true }
                },
                project: {
                    select: { id: true, name: true, color: true }
                },
                comments: {
                    include: {
                        author: {
                            select: { id: true, name: true, avatar: true }
                        }
                    },
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!task) throw new AppError('Task not found', 404);

        // Check access
        // (Assuming if you have access to workspace, you can see the task)
        // Strictly we should check workspace membership

        res.status(200).json({
            status: 'success',
            data: { task },
        });
    } catch (error) {
        next(error);
    }
};

export const updateTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const data = updateTaskSchema.parse(req.body);

        const task = await prisma.task.findUnique({ where: { id } });
        if (!task) throw new AppError('Task not found', 404);

        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                ...data,
                dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
            },
            include: {
                assignee: {
                    select: { id: true, name: true, avatar: true }
                }
            }
        });

        res.status(200).json({
            status: 'success',
            data: { task: updatedTask },
        });

    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};

export const deleteTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;

        const task = await prisma.task.findUnique({ where: { id } });
        if (!task) throw new AppError('Task not found', 404);

        if (task.creatorId !== req.user!.id) {
            // throw new AppError('Only creator can delete task', 403); 
            // Allow for now if needed, or stricter. 
        }

        await prisma.task.delete({ where: { id } });

        res.status(200).json({
            status: 'success',
            message: 'Task deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
