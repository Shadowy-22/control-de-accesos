# Control de Accesos

**Access-control platform for gated communities.** Companies register their workers and their insurance documents, each community decides who gets in, and guards look people up by ID at the gate and see right away whether they can enter, and why not.

Final project of the IT Analyst degree at UNSAdA (Argentina), built by a team of 5 over 12 weeks, up to release 1.0. Final grade: 9/10.

🔗 **[Try the live demo](https://control-de-accesos-demo.vercel.app)**: pick a role and look around, no sign-up needed. The first load may take a minute.

📐 **[Architecture and design decisions](docs/ARCHITECTURE.md)** · 📘 [Guía técnica (setup and development, in Spanish)](docs/GUIA-TECNICA.md)

> The interface is in Spanish.

![Administrator dashboard](docs/img/panel.png)

| Gate check (guard) | Access history (company) |
|---|---|
| ![Gate check](docs/img/garita.png) | ![Access history](docs/img/historial.png) |

*Screenshots use made-up test data.*

## What it does

| Role | What they can do |
|---|---|
| **Administrator** | Manages communities and their operators, and approves, rejects or suspends companies and self-employed workers |
| **Operator** | Runs one community: its guards, which companies are allowed in, and its access history |
| **Guard** | Looks up a worker by ID at the gate and registers entries and exits |
| **Company / self-employed worker** | Keeps workers and insurance documents up to date, and checks their own access history |

A worker can only enter if the community is active, their company is approved and allowed in that community, and their insurance documents have not expired. If any check fails, the guard sees the exact reason.

## Tech stack

- **Backend:** Java 17, Spring Boot 4, Spring Security, Spring Data JPA, Flyway, PostgreSQL 17
- **Frontend:** React 19, TypeScript, Vite, Ant Design, TanStack Query
- **Infrastructure:** Docker Compose, nginx
- **Testing:** JUnit and Mockito (400+ tests), and a Postman collection with 141 requests that covers every role

## Architecture

[![Architecture](docs/img/architecture.png)](docs/ARCHITECTURE.md)

- **Sessions that can be revoked instantly.** Tokens are signed JWTs, but every request also checks in the database that the session and the account are still valid. Logging out or suspending an account takes effect on the next request, not when the token expires.
- **Data isolation.** Each community and each company only sees its own data. This is enforced in the backend, not just hidden on screen.
- **One build for every environment.** The frontend does not know the backend's address: nginx forwards `/api`, and everything else is set through environment variables.

More diagrams, the data model and the alternatives we discarded: **[Architecture and design decisions](docs/ARCHITECTURE.md)**.

## My role

I'm [Juan Bautista Aguilar](https://github.com/Shadowy-22). I acted as the team's technical lead and worked mainly on:

- **Security:** login and JWT sessions, instant revocation, role permissions, data isolation, password recovery by email and first-administrator activation.
- **Infrastructure:** the Docker Compose setup and its environments, nginx with security headers, and request logging.
- **Shared foundations:** pagination, test data, the Postman collection, responsive layout and the administrator dashboard.
- **Technical documentation:** the architecture document, with the team's decisions and their reasons.
- **Teamwork:** splitting up tasks and reviewing Pull Requests.

My teammates built the community, operator, guard, company, worker, gate and access-history modules. This is a fork: the team's original repository, with everyone's contributions, is [here](https://github.com/sscarcelli-ops/Proyecto-de-desarrollo-2026-grupo-4).

## Run it locally

You only need Docker (Compose 2.24 or newer):

```bash
git clone https://github.com/Shadowy-22/control-de-accesos.git
cd control-de-accesos
docker compose --env-file docker/prueba.env up -d --build
```

The first build takes a few minutes. Then open http://localhost:5173 and sign in with any of these test users (password `Prueba123`):

| User | Role |
|---|---|
| `admin@seed.test` | Administrator |
| `operador@seed.test` | Operator |
| `guardia@seed.test` | Guard (try ID `30444555`, allowed in, or `30333444`, expired insurance) |
| `empresa@seed.test` | Company |

API docs (Swagger): http://localhost:8080/swagger-ui.html

To stop it: `docker compose --env-file docker/prueba.env down`

This setup is meant for local use only. Other environments, development setup and team conventions are in the [Guía técnica](docs/GUIA-TECNICA.md).
