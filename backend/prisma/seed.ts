import { PrismaClient, Priority, ProjectStatus, TaskStatus, TaskType, WorkspaceRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const avatarColors = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b'];

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);

  // Reset demo data so reseeding replaces the old Alex Smith sample workspace completely.
  await prisma.comment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.workspaceMember.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.user.deleteMany();

  const somsundar = await prisma.user.create({
    data: { name: 'Somsundar Kadathu', email: 'somsundar77@gmail.com', passwordHash, avatarColor: avatarColors[0] },
  });
  const ananya = await prisma.user.create({
    data: { name: 'Ananya Rao', email: 'ananya.rao@example.com', passwordHash, avatarColor: avatarColors[1] },
  });
  const rahul = await prisma.user.create({
    data: { name: 'Rahul Nair', email: 'rahul.nair@example.com', passwordHash, avatarColor: avatarColors[2] },
  });
  const priya = await prisma.user.create({
    data: { name: 'Priya Menon', email: 'priya.menon@example.com', passwordHash, avatarColor: avatarColors[3] },
  });

  const workspace = await prisma.workspace.create({
    data: {
      name: 'Somsundar AI Lab',
      slug: 'somsundar-ai-lab',
      ownerId: somsundar.id,
      imageUrl: null,
      settings: { theme: 'system', focus: 'AI data operations' },
      members: {
        create: [
          { userId: somsundar.id, role: WorkspaceRole.ADMIN },
          { userId: ananya.id, role: WorkspaceRole.ADMIN },
          { userId: rahul.id, role: WorkspaceRole.MEMBER },
          { userId: priya.id, role: WorkspaceRole.MEMBER },
        ],
      },
    },
  });

  const datasetProject = await prisma.project.create({
    data: {
      id: '11111111-1111-1111-1111-111111111111',
      workspaceId: workspace.id,
      name: 'LLM Dataset Curation',
      description: 'Curating, cleaning, and reviewing multilingual instruction-tuning datasets for AI model training.',
      priority: Priority.HIGH,
      status: ProjectStatus.ACTIVE,
      startDate: new Date('2026-03-01'),
      endDate: new Date('2026-05-30'),
      teamLeadId: somsundar.id,
      progress: 72,
      members: { create: [{ userId: somsundar.id }, { userId: ananya.id }, { userId: rahul.id }, { userId: priya.id }] },
    },
  });

  const evalProject = await prisma.project.create({
    data: {
      id: '22222222-2222-2222-2222-222222222222',
      workspaceId: workspace.id,
      name: 'AI Data Quality Ops',
      description: 'Running annotation QA, hallucination checks, red-team sampling, and benchmark packaging for production AI data.',
      priority: Priority.HIGH,
      status: ProjectStatus.ACTIVE,
      startDate: new Date('2026-03-05'),
      endDate: new Date('2026-06-20'),
      teamLeadId: ananya.id,
      progress: 48,
      members: { create: [{ userId: somsundar.id }, { userId: ananya.id }, { userId: rahul.id }, { userId: priya.id }] },
    },
  });

  const taskSeeds = [
    {
      id: '33333333-3333-3333-3333-333333333331',
      projectId: datasetProject.id,
      title: 'Review 10k prompt-response pairs',
      description: 'Audit the newly imported instruction dataset and flag low-quality samples before training.',
      status: TaskStatus.IN_PROGRESS,
      type: TaskType.TASK,
      priority: Priority.HIGH,
      assigneeId: somsundar.id,
      dueDate: new Date('2026-04-02'),
    },
    {
      id: '33333333-3333-3333-3333-333333333332',
      projectId: datasetProject.id,
      title: 'Build PII removal checklist',
      description: 'Create and validate a redaction checklist for personal data in scraped documents.',
      status: TaskStatus.IN_PROGRESS,
      type: TaskType.IMPROVEMENT,
      priority: Priority.HIGH,
      assigneeId: ananya.id,
      dueDate: new Date('2026-04-05'),
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      projectId: datasetProject.id,
      title: 'Tag unsafe examples for exclusion',
      description: 'Label harmful, biased, or policy-violating samples so they are excluded from the training set.',
      status: TaskStatus.TODO,
      type: TaskType.TASK,
      priority: Priority.HIGH,
      assigneeId: rahul.id,
      dueDate: new Date('2026-04-08'),
    },
    {
      id: '33333333-3333-3333-3333-333333333334',
      projectId: datasetProject.id,
      title: 'Prepare multilingual validation split',
      description: 'Assemble balanced English, Hindi, and Malayalam validation slices for model evaluation.',
      status: TaskStatus.TODO,
      type: TaskType.FEATURE,
      priority: Priority.MEDIUM,
      assigneeId: priya.id,
      dueDate: new Date('2026-04-10'),
    },
    {
      id: '33333333-3333-3333-3333-333333333335',
      projectId: evalProject.id,
      title: 'Run hallucination spot checks',
      description: 'Review sampled generations and classify unsupported claims in the evaluation set.',
      status: TaskStatus.IN_PROGRESS,
      type: TaskType.BUG,
      priority: Priority.HIGH,
      assigneeId: somsundar.id,
      dueDate: new Date('2026-04-03'),
    },
    {
      id: '33333333-3333-3333-3333-333333333336',
      projectId: evalProject.id,
      title: 'QA annotation consistency report',
      description: 'Compare annotator agreement across sentiment, toxicity, and refusal labels.',
      status: TaskStatus.TODO,
      type: TaskType.TASK,
      priority: Priority.MEDIUM,
      assigneeId: ananya.id,
      dueDate: new Date('2026-04-12'),
    },
    {
      id: '33333333-3333-3333-3333-333333333337',
      projectId: evalProject.id,
      title: 'Package benchmark release v1',
      description: 'Prepare versioned evaluation files, metadata, and changelog for internal release.',
      status: TaskStatus.TODO,
      type: TaskType.FEATURE,
      priority: Priority.MEDIUM,
      assigneeId: priya.id,
      dueDate: new Date('2026-04-15'),
    },
  ];

  for (const task of taskSeeds) {
    await prisma.task.create({ data: task });
  }

  await prisma.comment.createMany({
    data: [
      { taskId: taskSeeds[0].id, userId: somsundar.id, body: 'Started reviewing the highest-volume source batch first.' },
      { taskId: taskSeeds[0].id, userId: ananya.id, body: 'I will verify the rejection reasons and sampling thresholds.' },
      { taskId: taskSeeds[4].id, userId: rahul.id, body: 'Shared a shortlist of suspicious hallucination cases for manual review.' },
      { taskId: taskSeeds[5].id, userId: priya.id, body: 'Need final rubric version before freezing the consistency report.' },
    ],
    skipDuplicates: true,
  });
}

main().finally(() => prisma.$disconnect());
