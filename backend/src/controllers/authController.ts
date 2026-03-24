import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../utils/prisma.js';
import { signToken } from '../utils/jwt.js';
import { serializeUser } from '../utils/serialize.js';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return res.status(409).json({ message: 'Email already exists' });

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash,
      avatarColor: '#4f46e5',
    },
  });

  const workspaceSlug = `${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-workspace-${user.id.slice(0, 5)}`;
  await prisma.workspace.create({
    data: {
      name: `${data.name.split(' ')[0]}'s Workspace`,
      slug: workspaceSlug,
      ownerId: user.id,
      members: { create: { userId: user.id, role: 'ADMIN' } },
      settings: {},
    },
  });

  const token = signToken({ userId: user.id, email: user.email });
  res.status(201).json({ token, user: serializeUser(user) });
}

export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) return res.status(401).json({ message: 'Invalid email or password' });

  const valid = await bcrypt.compare(data.password, user.passwordHash);
  if (!valid) return res.status(401).json({ message: 'Invalid email or password' });

  const token = signToken({ userId: user.id, email: user.email });
  res.json({ token, user: serializeUser(user) });
}

export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: serializeUser(user) });
}
