# Locus

Agendamento nas clínicas-escola da UNIT-PE.

| Pasta | Stack |
|---|---|
| `backend/` | Java 21 · Spring Boot · PostgreSQL (API REST em `/api/v1`) |
| `frontend/` | Angular 22 (SPA) |

## Rodar localmente

1. **Backend** (Docker Desktop aberto):
   ```
   cd backend
   .\mvnw spring-boot:run
   ```
   API em http://localhost:8080 — Swagger em http://localhost:8080/swagger-ui.html

2. **Frontend**:
   ```
   cd frontend
   npm install
   npm start
   ```
   Abra http://localhost:4200. As chamadas a `/api/**` são repassadas ao backend pelo
   `proxy.conf.json`, então não há problema de CORS em desenvolvimento.

Usuário de teste: `paciente@locus.dev` / `Paciente@123` (outros em `backend/README.md`).

## Integração

- `frontend/src/app/core/auth.service.ts` — login, cadastro, recuperação de senha, `/auth/me` (JWT salvo no navegador).
- `frontend/src/app/core/auth.interceptor.ts` — envia `Authorization: Bearer <token>`.
- `features/services/services.service.ts` — catálogo (`GET /servicos`, `GET /servicos/{id}`).
- `features/appointments/appointments.service.ts` — vagas, solicitar, cancelar, reagendar e "Meus agendamentos".
- A área `/admin` ainda usa dados de demonstração (`admin.mock.ts`).

## Deploy

- Frontend: Vercel (`frontend/vercel.json` repassa `/api/*` ao backend).
- Backend + banco: veja o guia de deploy gratuito na conversa / `backend/deploy/README-PRODUCAO.md`.
