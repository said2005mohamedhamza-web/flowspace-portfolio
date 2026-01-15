
import { Request, Response, NextFunction } from 'express';
import { PrismaClient, WorkspaceRole } from '@prisma/client';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

const createWorkspaceSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    description: z.string().optional(),
});

const updateWorkspaceSchema = z.object({
    name: z.string().min(1, 'Name is required').optional(),
    description: z.string().optional(),
});

const addMemberSchema = z.object({
    email: z.string().email(),
    role: z.nativeEnum(WorkspaceRole),
});

export const createWorkspace = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, description } = createWorkspaceSchema.parse(req.body);

        const workspace = await prisma.workspace.create({
            data: {
                name,
                description,
                creatorId: req.user!.id,
                members: {
                    create: {
                        userId: req.user!.id,
                        role: 'OWNER',
                    },
                },
            },
        });

        res.status(201).json({
            status: 'success',
            data: { workspace },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};

export const getAllWorkspaces = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const workspaces = await prisma.workspace.findMany({
            where: {
                members: {
                    some: {
                        userId: req.user!.id,
                    },
                },
            },
            include: {
                _count: {
                    select: { members: true, projects: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        res.status(200).json({
            status: 'success',
            data: { workspaces },
        });
    } catch (error) {
        next(error);
    }
};

// getWorkspace
export const getWorkspace = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;

        const workspace = await prisma.workspace.findUnique({
            where: { id },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                avatar: true,
                            },
                        },
                    },
                },
                projects: true,
            },
        });

        if (!workspace) {
            throw new AppError('Workspace not found', 404);
        }

        // Check if user is a member
        const isMember = workspace.members.some((m) => m.userId === req.user!.id);
        if (!isMember) {
            throw new AppError('Not a member of this workspace', 403);
        }

        res.status(200).json({
            status: 'success',
            data: { workspace },
        });
    } catch (error) {
        next(error);
    }
};

export const updateWorkspace = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const { name, description } = updateWorkspaceSchema.parse(req.body);

        const workspace = await prisma.workspace.findUnique({
            where: { id },
            include: { members: true },
        });

        if (!workspace) throw new AppError('Workspace not found', 404);

        // Only OWNER or ADMIN can update
        const member = workspace.members.find((m) => m.userId === req.user!.id);
        if (!member || (member.role !== 'OWNER' && member.role !== 'ADMIN')) {
            throw new AppError('Insufficient permissions', 403);
        }

        const updatedWorkspace = await prisma.workspace.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(description && { description }),
            },
        });

        res.status(200).json({
            status: 'success',
            data: { workspace: updatedWorkspace },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};

export const addMember = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;
        const { email, role } = addMemberSchema.parse(req.body);

        const workspace = await prisma.workspace.findUnique({
            where: { id },
            include: { members: true },
        });

        if (!workspace) throw new AppError('Workspace not found', 404);

        // Check permissions
        const currentMember = workspace.members.find(m => m.userId === req.user!.id);
        if (!currentMember || (currentMember.role !== 'OWNER' && currentMember.role !== 'ADMIN')) {
            throw new AppError('Insufficient permissions', 403);
        }

        const userToAdd = await prisma.user.findUnique({ where: { email } });
        if (!userToAdd) throw new AppError('User not found', 404);

        const existingMember = workspace.members.find(m => m.userId === userToAdd.id);
        if (existingMember) throw new AppError('User is already a member', 400);

        const newMember = await prisma.workspaceMember.create({
            data: {
                workspaceId: id,
                userId: userToAdd.id,
                role,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true,
                    }
                }
            }
        });

        res.status(201).json({
            status: 'success',
            data: { member: newMember },
        });

    } catch (error) {
        if (error instanceof z.ZodError) {
            return next(new AppError(error.errors[0].message, 400));
        }
        next(error);
    }
};

export const deleteWorkspace = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id as string;

        const workspace = await prisma.workspace.findUnique({
            where: { id },
            include: { members: true },
        });

        if (!workspace) throw new AppError('Workspace not found', 404);

        const member = workspace.members.find((m) => m.userId === req.user!.id);
        if (!member || member.role !== 'OWNER') {
            throw new AppError('Only the owner can delete the workspace', 403);
        }

        await prisma.workspace.delete({ where: { id } });

        res.status(200).json({
            status: 'success',
            message: 'Workspace deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
