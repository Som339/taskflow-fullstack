import { Request, Response } from 'express';
import { WorkspaceRole } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../utils/prisma.js';
import { serializeWorkspace } from '../utils/serialize.js';

const createWorkspaceSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional().nullable(),
});

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(['ADMIN', 'MEMBER']).default('MEMBER'),
  message: z.string().optional().nullable(),
});

const updateWorkspaceSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  settings: z.record(z.any()).optional(),
});

const workspaceInclude = {
  owner: true,
  members: { include: { user: true } },
  projects: {
    include: {
      teamLead: true,
      members: { include: { user: true } },
      tasks: { include: { assignee: true, comments: { include: { user: true } } } },
    },
  },
};

export async function listWorkspaces(req: Request, res: Response) {
  const links = await prisma.workspaceMember.findMany({
    where: { userId: req.user!.id },
    include: { workspace: { include: workspaceInclude } }
  });
  res.json({ workspaces: links.map((link) => serializeWorkspace(link.workspace)) });
}

export async function createWorkspace(req: Request, res: Response) {
  const data = createWorkspaceSchema.parse(req.body);
  const slug = `${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
  const workspace = await prisma.workspace.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      ownerId: req.user!.id,
      settings: {},
      members: { create: { userId: req.user!.id, role: WorkspaceRole.ADMIN } },
    },
    include: workspaceInclude,
  });
  res.status(201).json({ workspace: serializeWorkspace(workspace) });
}

export async function updateWorkspace(req: Request, res: Response) {
  const data = updateWorkspaceSchema.parse(req.body);
  const workspace = await prisma.workspace.update({
    where: { id: req.params.workspaceId },
    data,
    include: workspaceInclude,
  });
  res.json({ workspace: serializeWorkspace(workspace) });
}

export async function inviteMember(req: Request, res: Response) {
  const data = inviteSchema.parse(req.body);
  let user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.email.split('@')[0],
        passwordHash: '$2b$10$exampleplaceholderhashforinviteeeeee',
        avatarColor: '#0ea5e9',
      },
    });
  }

  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId: req.params.workspaceId, userId: user.id } },
    update: { role: data.role, message: data.message || '' },
    create: { workspaceId: req.params.workspaceId, userId: user.id, role: data.role, message: data.message || '' },
  });

  const workspace = await prisma.workspace.findUniqueOrThrow({
    where: { id: req.params.workspaceId },
    include: workspaceInclude,
  });
  res.json({ workspace: serializeWorkspace(workspace) });
}
