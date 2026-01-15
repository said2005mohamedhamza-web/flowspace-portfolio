
import { Request, Response, NextFunction } from 'express';
import { PrismaClient, ProjectStatus } from '@prisma/client';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

const createProjectSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    description: z.string().optional(),
    workspaceId: z.string().min(1, 'Workspace ID is required'),
    status: z.nativeEnum(ProjectStatus).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
});

const updateProjectSchema = z.object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
    status: z.nativeEnum(ProjectStatus).optional(),
    color: z.string().optional(),
});

export const createProject = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, description, workspaceId, status, startDate, endDate } = createProjectSchema.parse(req.body);

        // Verify workspace membership
        const membership = await prisma.workspaceMember.findUnique({
            where: {
                userId_workspaceId: {
                    userId: req.user!.id,
                    workspaceId,
                }
            }
        });

        if (!membership) {
            throw new AppError('You are not a member of this workspace', 403);
        }

        const project = await prisma.project.create({
            data: {
                name,
                description,
                workspaceId,
                creatorId: req.user!.id,
                status: status || 'ACTIVE',
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
            },
        });

        res.status(201).json({
            status: 'success',
            data: { project },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};

export const getAllProjects = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { workspaceId } = req.query;

        if (!workspaceId) {
            // Return all projects user has access to
            const projects = await prisma.project.findMany({
                where: {
                    workspace: {
                        members: {
                            some: {
                                userId: req.user!.id
                            }
                        }
                    }
                },
                include: {
                    _count: {
                        select: { tasks: true }
                    }
                },
                orderBy: { updatedAt: 'desc' }
            });

            return res.status(200).json({
                status: 'success',
                data: { projects }
            });
        }

        // Return projects for specific workspace
        const projects = await prisma.project.findMany({
            where: {
                workspaceId: String(workspaceId),
                workspace: {
                    members: {
                        some: { userId: req.user!.id }
                    }
                }
            },
            include: {
                _count: {
                    select: { tasks: true }
                }
            },
            orderBy: { updatedAt: 'desc' },
        });

        return res.status(200).json({
            status: 'success',
            data: { projects },
        });
    } catch (error) {
        return next(error);
    }
};

export const getProject = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;

        const project = await prisma.project.findUnique({
            where: { id },
            include: {
                workspace: {
                    select: { id: true, name: true }
                },
                tasks: {
                    take: 5,
                    orderBy: { updatedAt: 'desc' },
                    include: {
                        assignee: {
                            select: { id: true, name: true, avatar: true }
                        }
                    }
                },
                _count: { select: { tasks: true } },
            }
        });

        if (!project) throw new AppError('Project not found', 404);

        // Check if user has access to workspace
        const hasAccess = await prisma.workspaceMember.findUnique({
            where: {
                userId_workspaceId: {
                    userId: req.user!.id,
                    workspaceId: project.workspaceId!,
                }
            }
        });

        if (!hasAccess) throw new AppError('Access denied', 403);

        res.status(200).json({
            status: 'success',
            data: { project },
        });

    } catch (error) {
        next(error);
    }
};

export const updateProject = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const data = updateProjectSchema.parse(req.body);

        const project = await prisma.project.findUnique({
            where: { id },
            include: { workspace: { include: { members: true } } } // Need to check permissions
        });

        if (!project) throw new AppError('Project not found', 404);

        const member = project.workspace?.members.find(m => m.userId === req.user!.id);
        if (!member) throw new AppError('Access denied', 403);

        const updatedProject = await prisma.project.update({
            where: { id },
            data,
        });

        res.status(200).json({
            status: 'success',
            data: { project: updatedProject },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};

export const deleteProject = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;

        const project = await prisma.project.findUnique({
            where: { id },
            include: { workspace: { include: { members: true } } }
        });

        if (!project) throw new AppError('Project not found', 404);

        // Only Admin/Owner can delete
        const member = project.workspace?.members.find(m => m.userId === req.user!.id);
        if (!member || (member.role !== 'OWNER' && member.role !== 'ADMIN')) {
            throw new AppError('Insufficient permissions', 403);
        }

        await prisma.project.delete({ where: { id } });

        res.status(200).json({
            status: 'success',
            message: 'Project deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};
