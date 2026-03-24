import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma.js';
import { serializeComment, serializeTask } from '../utils/serialize.js';

const taskUpdateSchema = z.object({
  title: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  type: z.enum(['TASK', 'BUG', 'FEATURE', 'IMPROVEMENT', 'OTHER']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  assigneeId: z.string().optional().nullable(),
  due_date: z.string().optional().nullable(),
});

const commentSchema = z.object({ body: z.string().min(1) });

export async function updateTask(req: Request, res: Response) {
  const data = taskUpdateSchema.parse(req.body);
  const task = await prisma.task.update({
    where: { id: req.params.taskId },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.type !== undefined ? { type: data.type } : {}),
      ...(data.priority !== undefined ? { priority: data.priority } : {}),
      ...(data.assigneeId !== undefined ? { assigneeId: data.assigneeId } : {}),
      ...(data.due_date !== undefined ? { dueDate: data.due_date ? new Date(data.due_date) : null } : {}),
    },
    include: { assignee: true, comments: { include: { user: true } } },
  });
  res.json({ task: serializeTask(task) });
}

export async function deleteTasks(req: Request, res: Response) {
  const data = z.object({ taskIds: z.array(z.string()).min(1) }).parse(req.body);
  await prisma.comment.deleteMany({ where: { taskId: { in: data.taskIds } } });
  await prisma.task.deleteMany({ where: { id: { in: data.taskIds } } });
  res.json({ ok: true, taskIds: data.taskIds });
}

export async function addComment(req: Request, res: Response) {
  const data = commentSchema.parse(req.body);
  const comment = await prisma.comment.create({
    data: { taskId: req.params.taskId, userId: req.user!.id, body: data.body },
    include: { user: true },
  });
  res.status(201).json({ comment: serializeComment(comment) });
}
