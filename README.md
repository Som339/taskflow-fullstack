# 🚀 TaskFlow — Full-Stack Project Management Platform

A modern, full-stack project management application built to simulate real-world SaaS tools like Jira, Asana, and ClickUp.

---

## 🔥 Overview
TaskFlow is a full-stack web application that allows users to manage projects, tasks, and teams with authentication and persistent database storage.

---

## 🧠 Key Features
- JWT Authentication
- Role-based access (admin/member)
- Project & Task management
- Team collaboration
- PostgreSQL database using Prisma ORM
- Docker-based setup

---

## 🧱 Tech Stack

### Frontend
- React
- Vite
- Redux Toolkit

### Backend
- Node.js
- Express
- Prisma

### Database
- PostgreSQL

### Tools
- Docker
- Git & GitHub

---

## ⚙️ Local Setup

### 1. Start Database
docker compose up -d

### 2. Backend Setup
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev

### 3. Frontend Setup
cd ..
npm install
npm run dev

---

## 🔑 Demo Login
Email: somsundar77@gmail.com
Password: password123

---

## 📌 Notes
- Make sure Docker is running
- Backend runs on http://localhost:4000
- Frontend runs on http://localhost:5173

---

## 👨‍💻 Author
Somsundar Kadathu  
GitHub: https://github.com/Som339
