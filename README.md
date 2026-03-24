# TaskFlow Full-Stack Project Management App

A resume-ready project management platform with:
- React + Vite frontend
- Express + TypeScript backend
- Prisma ORM
- PostgreSQL database
- JWT authentication
- Role-based workspace membership
- Projects, tasks, comments, members, and workspace management

## Demo account after seeding
- **Email:** somsundar77@gmail.com
- **Password:** password123

## Tech stack
### Frontend
- React 19
- Redux Toolkit
- React Router
- Tailwind CSS
- React Hook Form

### Backend
- Node.js
- Express 5
- TypeScript
- Prisma
- PostgreSQL
- JWT + bcrypt
- Zod validation

## Local development
### 1. Start PostgreSQL
Use Docker Desktop:
```bash
docker compose up -d
```

### 2. Backend setup
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

The API runs on `http://localhost:4000`.

### 3. Frontend setup
In a second terminal:
```bash
cp .env.example .env
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

### 4. Run both together
After the backend has been installed at least once:
```bash
npm run dev:full
```

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/workspaces`
- `POST /api/workspaces`
- `PATCH /api/workspaces/:workspaceId`
- `POST /api/workspaces/:workspaceId/invite`
- `POST /api/projects/workspace/:workspaceId`
- `PATCH /api/projects/:projectId`
- `POST /api/projects/:projectId/members`
- `POST /api/projects/:projectId/tasks`
- `PATCH /api/tasks/:taskId`
- `DELETE /api/tasks`
- `POST /api/tasks/:taskId/comments`

## Resume wording
**TaskFlow – Full-Stack Project Management Platform**
- Built a full-stack project management system with JWT auth, role-based workspaces, projects, task lifecycle management, comments, filters, and dashboards.
- Implemented a React frontend with Redux Toolkit and a Node/Express API backed by PostgreSQL and Prisma.
- Added protected routes, form validation, loading/error states, pagination, Docker-based local database setup, and deploy-ready configuration.

## Deployment
### Frontend (Vercel)
- Root directory: project root
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=<your deployed backend URL>`

### Backend (Render or Railway)
- Root directory: `backend`
- Build command: `npm install && npx prisma generate && npm run build`
- Start command: `npx prisma migrate deploy && npm run start`
- Environment variables:
  - `DATABASE_URL`
  - `JWT_SECRET`
  - `CLIENT_URL`
  - `PORT`

### Database (Neon or Supabase)
- Create a PostgreSQL database
- Copy the connection string into `DATABASE_URL`
- Run:
```bash
cd backend
npx prisma migrate deploy
npm run prisma:seed
```

## Testing
Backend test:
```bash
cd backend
npm test
```

## What changed from the original project
- Replaced mock-only auth with real JWT login/register flow
- Added a TypeScript Express API
- Added PostgreSQL + Prisma data model
- Replaced fake data mutations with real API-backed create/update/delete flows
- Added workspace invitations, project members, task comments, and protected routes
- Added pagination, validation, loading states, and deploy docs

## Notes
- The frontend production build was verified successfully.
- The backend includes full source, schema, seed, and scripts. Install and run it locally with PostgreSQL or a hosted Postgres provider.
