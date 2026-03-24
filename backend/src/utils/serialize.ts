import { ProjectStatus, TaskStatus } from '@prisma/client';

const avatarFor = (name: string, color?: string | null) => ({
  name,
  color: color || '#4f46e5',
});

export const serializeUser = (user: any) => ({
  id: user.id,
  name: user.name,
  fullName: user.name,
  email: user.email,
  image: user.image || null,
  avatar: avatarFor(user.name, user.avatarColor),
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const serializeComment = (comment: any) => ({
  id: comment.id,
  body: comment.body,
  text: comment.body,
  createdAt: comment.createdAt,
  updatedAt: comment.updatedAt,
  userId: comment.userId,
  user: serializeUser(comment.user),
});

export const serializeTask = (task: any) => ({
  id: task.id,
  projectId: task.projectId,
  title: task.title,
  description: task.description,
  status: task.status,
  type: task.type,
  priority: task.priority,
  assigneeId: task.assigneeId,
  due_date: task.dueDate,
  dueDate: task.dueDate,
  createdAt: task.createdAt,
  updatedAt: task.updatedAt,
  assignee: task.assignee ? serializeUser(task.assignee) : null,
  comments: (task.comments || []).map(serializeComment),
});

export const serializeProject = (project: any) => {
  const tasks = (project.tasks || []).map(serializeTask);
  const total = tasks.length;
  const completed = tasks.filter((t: any) => t.status === TaskStatus.DONE).length;
  const progress = total === 0 ? project.progress : Math.round((completed / total) * 100);
  return {
    id: project.id,
    workspaceId: project.workspaceId,
    name: project.name,
    description: project.description,
    priority: project.priority,
    status: project.status,
    start_date: project.startDate,
    end_date: project.endDate,
    team_lead: project.teamLeadId,
    progress,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    tasks,
    members: (project.members || []).map((member: any) => ({
      id: member.id,
      userId: member.userId,
      projectId: member.projectId,
      user: serializeUser(member.user),
    })),
  };
};

export const serializeWorkspace = (workspace: any) => ({
  id: workspace.id,
  name: workspace.name,
  slug: workspace.slug,
  description: workspace.description,
  settings: workspace.settings || {},
  ownerId: workspace.ownerId,
  createdAt: workspace.createdAt,
  updatedAt: workspace.updatedAt,
  image_url: workspace.imageUrl,
  members: (workspace.members || []).map((member: any) => ({
    id: member.id,
    userId: member.userId,
    workspaceId: member.workspaceId,
    role: member.role,
    message: member.message,
    user: serializeUser(member.user),
  })),
  projects: (workspace.projects || []).map(serializeProject),
  owner: workspace.owner ? serializeUser(workspace.owner) : null,
});
