# Hospital Management System

## Overview

AI-powered Hospital Management System built on a pnpm workspace monorepo using TypeScript.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **AI**: Replit AI Integrations (OpenAI - gpt-5.2)

## Features

### Core
- **Patient Management** — Add, view, and search patients
- **Doctor Management** — Add, view, and search doctors
- **Appointment System** — Book appointments with overlap prevention, cancel appointments
- **Dashboard** — Live stats (total patients, doctors, appointments, today's count) + recent appointments

### AI Features
- **AI Symptom Checker** — Input symptoms, get possible conditions + urgency level + recommendations
- **AI Health Risk Analyzer** — Input symptoms + age + weight + hemoglobin → risk level (Low/Medium/High) + conditions + advice
- **AI Hospital Chatbot** — Streaming OpenAI chatbot for hospital-related Q&A

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (patients, doctors, appointments, AI routes)
│   └── hospital-app/       # React + Vite frontend
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas
│   ├── db/                 # Drizzle ORM schema + DB connection
│   ├── integrations-openai-ai-server/  # OpenAI server-side client
│   └── integrations-openai-ai-react/   # OpenAI React hooks
└── scripts/                # Utility scripts
```

## Database Schema

- `patients` — id, name, age, gender, phone, email, blood_group, address, created_at
- `doctors` — id, name, specialization, phone, email, experience, qualification, available, created_at
- `appointments` — id, patient_id, doctor_id, appointment_date, appointment_time, reason, status, notes, created_at
- `conversations` — id, title, created_at (for AI chatbot)
- `messages` — id, conversation_id, role, content, created_at (for AI chatbot)

## API Routes

All routes are under `/api`:

- `GET/POST /api/patients` — List / create patients
- `GET /api/patients/:id` — Get patient by ID
- `GET/POST /api/doctors` — List / create doctors
- `GET /api/doctors/:id` — Get doctor by ID
- `GET/POST /api/appointments` — List / book appointments (409 on overlap)
- `GET/DELETE /api/appointments/:id` — Get / cancel appointment
- `GET /api/dashboard/stats` — Dashboard statistics
- `GET /api/dashboard/recent-appointments` — Recent appointments with patient/doctor details
- `POST /api/ai/symptom-checker` — AI symptom analysis
- `POST /api/ai/health-risk` — AI health risk assessment
- `GET/POST /api/openai/conversations` — List / create chatbot conversations
- `GET/DELETE /api/openai/conversations/:id` — Get / delete conversation
- `GET/POST /api/openai/conversations/:id/messages` — List messages / send message (SSE stream)

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned by Replit)
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — Replit AI proxy URL (auto-set)
- `AI_INTEGRATIONS_OPENAI_API_KEY` — Replit AI key (auto-set)
- `PORT` — Service port (auto-assigned per artifact)
- `SESSION_SECRET` — Available but not currently used

## Development

```bash
# Install dependencies
pnpm install

# Push DB schema
pnpm --filter @workspace/db run push

# Start API server
pnpm --filter @workspace/api-server run dev

# Start frontend
pnpm --filter @workspace/hospital-app run dev

# Codegen (after OpenAPI spec changes)
pnpm --filter @workspace/api-spec run codegen
```
