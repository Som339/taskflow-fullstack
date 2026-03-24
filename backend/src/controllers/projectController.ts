import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma.js';
import { serializeProject, serializeTask } from '../utils/serialize.js';

const projectSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional().nullable(),
  status: z.enum(['PLANNING', 'ACTIVE', 'COMPLETED', 'ON_HOLD', 'CANCELLED']).default('PLANNING'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
  team_member_ids: z.array(z.string()).default([]),
  team_lead: z.string().optional().nullable(),
});

const addProjectMemberSchema = z.object({ userId: z.string() });

const taskSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional().nullable(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).default('TODO'),
  type: z.enum(['TASK', 'BUG', 'FEATURE', 'IMPROVEMENT', 'OTHER']).default('TASK'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  assigneeId: z.string().optional().nullable(),
  due_date: z.string().optional().nullable(),
});

const projectInclude = {
  teamLead: true,
  members: { include: { user: true } },
  tasks: { include: { assignee: true, comments: { include: { user: true } } } },
};

export async function createProject(req: Request, res: Response) {
  const data = projectSchema.parse(req.body);
  const memberIds = Array.from(new Set([req.user!.id, ...data.team_member_ids, ...(data.team_lead ? [data.team_lead] : [])]));
  const project = await prisma.project.create({
    data: {
      workspaceId: req.params.workspaceId,
      name: data.name,
      description: data.description,
      status: data.status,
      priority: data.priority,
      startDate: data.start_date ? new Date(data.start_date) : null,
      endDate: data.end_date ? new Date(data.end_date) : null,
      teamLeadId: data.team_lead || null,
      members: { create: memberIds.map((userId) => ({ userId })) },
    },
    include: projectInclude,
  });
  res.status(201).json({ project: serializeProject(project) });
}

export async function updateProject(req: Request, res: Response) {
  const data = projectSchema.partial().parse(req.body);
  const project = await prisma.project.update({
    where: { id: req.params.projectId },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.priority !== undefined ? { priority: data.priority } : {}),
      ...(data.start_date !== undefined ? { startDate: data.start_date ? new Date(data.start_date) : null } : {}),
      ...(data.end_date !== undefined ? { endDate: data.end_date ? new Date(data.end_date) : null } : {}),
      ...(data.team_lead !== undefined ? { teamLeadId: data.team_lead } : {}),
    },
    include: projectInclude,
  });
  res.json({ project: serializeProject(project) });
}

export async function addProjectMember(req: Request, res: Response) {
  const data = addProjectMemberSchema.parse(req.body);
  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: req.params.projectId, userId: data.userId } },
    update: {},
    create: { projectId: req.params.projectId, userId: data.userId },
  });
  const project = await prisma.project.findUniqueOrThrow({ where: { id: req.params.projectId }, include: projectInclude });
  res.json({ project: serializeProject(project) });
}

export async function createTask(req: Request, res: Response) {
  const data = taskSchema.parse(req.body);
  const task = await prisma.task.create({
    data: {
      projectId: req.params.projectId,
      title: data.title,
      description: data.description,
      status: data.status,
      type: data.type,
      priority: data.priority,
      assigneeId: data.assigneeId || null,
      dueDate: data.due_date ? new Date(data.due_date) : null,
    },
    include: { assignee: true, comments: { include: { user: true } } },
  });
  res.status(201).json({ task: serializeTask(task) });
}
