# Architecture and design decisions

How the system is built, what the team decided and why. It is a summary of the technical document delivered with the project. Code, tables and modules are named in Spanish, so there is a short [glossary](#glossary) at the end.

## Overview

![Architecture](img/architecture.png)

One Spring Boot backend exposes a REST API (75 endpoints), a React single-page app consumes it, and PostgreSQL stores the data. Everything runs in Docker containers.

## The path of a request

![Request path](img/request-path.png)

| Layer | Does | Does not |
|---|---|---|
| **Controller** | Validates the format, checks the role, calls its Service | Contain business rules or access the database |
| **Service** | Business rules and transactions | Know about HTTP |
| **Repository** | Reads and writes the database | Contain business rules |

Only DTOs travel between the API and the outside, so internal data such as password hashes is never exposed. One global handler turns every exception into the same error format (RFC 9457) with a stable `code`, and the frontend relies on that code, never on the text.

## Backend modules

![Modules](img/modules.png)

Code is grouped by feature (`barrio`, `trabajador`, `garita`) instead of by technical type. With five people working at the same time, this kept everyone in their own folder and avoided constant Git conflicts.

## Data model

![Data model](img/data-model.png)

- **Flyway owns the schema.** Every change is a new dated script, and Hibernate only validates. If an entity does not match its table, the app does not start and the error shows up right away.
- **Movements are only inserted, never edited,** so the access history is always complete. When a community is deactivated or a company is suspended, anyone still inside gets an automatic exit with its reason.
- **Document status is calculated, not stored,** so it can never be out of date.

## Key decisions

| Topic | Decision | Why |
|---|---|---|
| Sessions | JWT plus a session version number per user, compared on every request | Logging out, changing the password or suspending an account works instantly, without a table of revoked tokens that keeps growing |
| Data isolation | The user always comes from the token, never from the URL or the body. Someone else's resource returns 404 | It does not even reveal that the resource exists |
| Account privacy | Login and password recovery give the same answer whether or not the email exists | Nobody can find out who has an account |
| Gate check | A PostgreSQL function returns "allowed" and the reason | It crosses many tables and has to answer in under 2 seconds |
| Concurrency | Database locks when registering a movement or assigning an operator | Two people acting at the same time cannot register a double entry or leave a community with two operators |
| Files | Saved through a `FileStorageService` interface. The real type is checked by content, names are generated, and downloads require permission | Moving to a service like Amazon S3 only needs a new implementation |
| Configuration | Everything comes from environment variables. In production, the backend refuses to start with the example credentials | Same build everywhere, and no accidental insecure installation |
| Logs | Every line carries a request number and a user id, never personal data | A problem can be traced without exposing anyone |

## Alternatives we discarded

| Alternative | Why not |
|---|---|
| Microservices, hexagonal architecture | Extra complexity with no benefit for a project of this size |
| All the logic in stored procedures | Harder to test and maintain. Only the gate check is in the database |
| Session cookies | The browser sends them automatically, which would require extra protection against CSRF |
| Caching the session check (Redis) | Revocation would no longer be immediate. It would make sense with many more users |
| Editable permissions table | Each role has its own scope and permissions are not shared, so it would only add a query per request |
| Infinite scroll | It piles up records in memory. All lists are paginated on the server |

## Glossary

| Spanish | English |
|---|---|
| `barrio` | gated community |
| `garita` | gate |
| `guardia` | guard |
| `operador` | operator (manages one community) |
| `perfil` | profile of a company or self-employed worker |
| `monotributista` | self-employed worker |
| `trabajador` | worker |
| `movimiento` | entry or exit |
| `habilitacion` | permission to work in a community |
| ART | work-accident insurance, mandatory for employees in Argentina |
