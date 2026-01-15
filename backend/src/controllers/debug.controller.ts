import { Request, Response, NextFunction } from 'express';
import { PrismaClient, TaskStatus, TaskPriority } from '@prisma/client';

const prisma = new PrismaClient();

export const seedDemoData = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id;

        // 1. Get or create a workspace
        let workspace = await prisma.workspace.findFirst({
            where: { creatorId: userId }
        });

        if (!workspace) {
            workspace = await prisma.workspace.create({
                data: {
                    name: "My Awesome Workspace",
                    creatorId: userId
                }
            });
            await prisma.workspaceMember.create({
                data: {
                    userId,
                    workspaceId: workspace.id,
                    role: 'OWNER'
                }
            });
        }

        // 2. Create sample projects
        const projectsData = [
            { name: "Website Redesign", description: "Modernizing the corporate landing page with Next.js", color: "#3B82F6" },
            { name: "Mobile App API", description: "Building high-performance REST endpoints for the iOS app", color: "#8B5CF6" },
            { name: "Customer Portal", description: "Self-service dashboard for our top clients", color: "#10B981" }
        ];

        const projects = [];
        for (const p of projectsData) {
            const project = await prisma.project.create({
                data: {
                    ...p,
                    creatorId: userId,
                    workspaceId: workspace.id,
                }
            });
            projects.push(project);
        }

        // 3. Create sample tasks
        const tasksData = [
            { title: "Design System UI Kit", priority: TaskPriority.HIGH, status: TaskStatus.DONE, projectId: projects[0].id },
            { title: "Authentication Flow", priority: TaskPriority.URGENT, status: TaskStatus.IN_PROGRESS, projectId: projects[1].id },
            { title: "API Documentation", priority: TaskPriority.MEDIUM, status: TaskStatus.TODO, projectId: projects[1].id },
            { title: "Hero Section Animation", priority: TaskPriority.LOW, status: TaskStatus.IN_REVIEW, projectId: projects[0].id },
            { title: "Payment Integration", priority: TaskPriority.URGENT, status: TaskStatus.TODO, projectId: projects[2].id },
            { title: "Fix Mobile Layout Bugs", priority: TaskPriority.HIGH, status: TaskStatus.IN_PROGRESS, projectId: projects[0].id }
        ];

        for (const t of tasksData) {
            await prisma.task.create({
                data: {
                    ...t,
                    creatorId: userId,
                    workspaceId: workspace.id,
                }
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Demo data seeded successfully!',
            data: { projectsCount: projects.length, tasksCount: tasksData.length }
        });

    } catch (error) {
        next(error);
    }
};
