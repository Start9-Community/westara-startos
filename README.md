<p align="center">
  <img src="icon.png" alt="Westara Logo" width="21%">
</p>

# Westara on StartOS

> Everything not listed in this document should behave the same as upstream
> Westara. If a feature, setting, or behavior is not mentioned here, the
> upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

Westara is an open-source, self-hosted household finance and net-worth application licensed under AGPL-3.0-only ([upstream repository](https://github.com/westara/westara)). This StartOS package runs Westara in sovereign mode with a bundled local PostgreSQL database and an internal background scheduler.

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

This package bundles two OCI images built for x86_64: the Westara application image built from upstream source in sovereign mode, and a digest-pinned Alpine PostgreSQL image. Four subcontainers run inside the service: one for PostgreSQL, one oneshot for database preparation and migrations, one for the Next.js web application, and one for the internal scheduler.

| Subcontainer | Image ID | Role | Network |
| --- | --- | --- | --- |
| `postgres-sub` | `postgres` | Local PostgreSQL database | Listens on `127.0.0.1:5432` only |
| `prepare-db-sub` | `main` | Oneshot running `node scripts/prepare-self-host-db.mjs` | Connects to local PostgreSQL |
| `westara-sub` | `main` | Web application (`./entrypoint.sh`) | Listens on port `3003` |
| `cron-sub` | `main` | Internal scheduler (`node scripts/run-internal-cron.mjs`) | Calls `http://127.0.0.1:3003` |

StartOS injects the runtime environment variables (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEXTAUTH_URL`, `AUTH_URL`, `NEXTAUTH_SECRET`, `AUTH_SECRET`, `CRON_SECRET`, `INTEGRATION_SECRETS_KEY`, `BOOK_SECRETS_KEY`, `INTERNAL_CRON_ENABLED`) from generated secrets and the configured Primary URL. PostgreSQL uses two roles: an owner role (`westara_owner`) for migrations and admin CLI actions, and a row-level-security application role (`captain_app`) for runtime queries.

---

## Volume and Data Layout

Persistent state is split across two package-owned StartOS volumes so database storage and service secrets stay cleanly separated.

| Volume | Mountpoint | Subcontainer | Contents |
| --- | --- | --- | --- |
| `db` | `/var/lib/postgresql` | `postgres-sub` | PostgreSQL data directory (`/var/lib/postgresql/data`, UTF-8, `C.UTF-8` locale) |
| `main` | Package file helper root | StartOS host | `store.json` containing the Primary URL and generated service secrets |

---

## File Models

The package manages a single JSON file model on volume `main` that holds the Primary URL and the six generated secrets.

- `store.json` (volume `main`): stores `primaryUrl`, `postgresOwnerPassword`, `captainAppPassword`, `nextauthSecret`, `cronSecret`, `integrationSecretsKey`, and `bookSecretsKey`.

All six secrets are generated once on fresh install during `initializeService`. On update or restore, the package verifies that all six keys exist and refuses to start if any are missing, rather than regenerating encryption keys that would render encrypted household fields unreadable.

---

## Dependencies

None. Westara bundles its own local PostgreSQL instance and requires no other StartOS services.

---

## Network Access and Interfaces

Westara exposes a single HTTP web interface through StartOS MultiHost and keeps PostgreSQL bound strictly to loopback.

| Interface ID | Type | Internal Port | Protocol | Notes |
| --- | --- | --- | --- | --- |
| `ui` | UI | `3003` | HTTP (TLS terminated by StartOS) | Exported via `ui-multi`; preferred launcher address follows `primaryUrl` |

PostgreSQL listens only on `127.0.0.1:5432` inside the service network namespace and is never exposed outside the service. Outbound network traffic is limited to public market-price lookups performed by the scheduler and any bank or broker connection you configure inside Westara.

---

## Installation and First-Run Flow

Installing Westara initializes the six secrets in `store.json`, starts PostgreSQL, runs database preparation and migrations, and starts the web application and scheduler. No default user account is created automatically.

After the service starts and all health checks turn green, the administrator runs **Set Primary URL** to bind the LAN, Tor, or VPN address used for authentication callbacks, and then runs **Create Admin Account** to provision the first household owner. Additional household members are added by the administrator through **Add Household Member**.

---

## Actions

Every administrative operation runs against the local PostgreSQL database using the owner role or updates `store.json`. Generated passwords are displayed once in the StartOS action result and never stored or logged; typed passwords are never echoed or logged.

| Action ID | When to run | Cost / Side effects | Repeatable |
| --- | --- | --- | --- |
| `set-primary-url` | After install or whenever the access URL changes | Updates `store.json` and restarts Westara | Yes |
| `create-admin-account` | To create the first household owner or an additional independent household admin | Inserts user, household, and membership rows; refuses duplicate emails | Safe on retry (duplicate email fails cleanly) |
| `add-household-member` | To add a login (member, admin, or viewer) to an existing household | Inserts user and membership rows (max 6 people per household) | Yes (existing member is a no-op; password unchanged) |
| `list-accounts` | To inspect existing account emails and 2FA status | Read-only query | Yes |
| `reset-account-password` | When a user forgets their password or loses their 2FA device | Updates password hash, revokes all active sessions, optionally clears 2FA | Yes |
| `disable-account` | To suspend or re-enable a login without deleting household data | Prefixes or strips the stored password hash, revokes sessions and MCP grants; blocks disabling the last enabled owner/admin | Yes (same state is a no-op) |
| `check-health` | To verify app readiness on demand | Read-only HTTP request to `/api/health/ready` inside the service | Yes |

---

## Tasks

The package registers one important StartOS task so administrators select the authentication URL before signing in.

- `set-primary-url` (severity: `important`): prompts the administrator to choose the address Westara uses for sign-in links and callbacks.

---

## Health Checks

Three daemon health checks monitor database readiness, web interface availability, and the background scheduler.

| Check ID | Display Name | Mechanism |
| --- | --- | --- |
| `postgres` | Database | `pg_isready -h 127.0.0.1 -U westara_owner -d westara` |
| `westara` | Web Interface | TCP port check on port `3003` |
| `cron` | Scheduler | Reports running once `westara` is up and `cron-sub` starts |

The on-demand `check-health` action additionally inspects `/api/health/ready` for environment, database connectivity, migrations, and row-level-security role verification.

---

## Backups and Restore

Backups capture a consistent logical PostgreSQL dump together with the `main` volume containing `store.json` and all encryption keys.

- **Backup:** uses StartOS `Backups.withPgDump` against the `db` volume plus a full copy of volume `main`.
- **Restore:** restores volume `main` first, verifies that all six secrets are present in `store.json`, recreates PostgreSQL with UTF-8 / `C.UTF-8`, and replays the dump.
- **Security note:** because backups contain both the database dump and the encryption keys, protect your StartOS backup password accordingly. See the [Security Policy](https://github.com/westara/westara-startos/blob/main/SECURITY.md) for details.

---

## Limitations and Differences

Running Westara on StartOS differs from Westara Cloud in architecture support, account provisioning, and outbound email.

- **Architecture:** x86_64 only. ARM (aarch64) is not currently built or supported.
- **Distribution:** sideload `.s9pk` from GitHub Releases (technical setup).
- **Accounts:** accounts are created exclusively by the server administrator through StartOS Actions; self-service registration and outbound email delivery are disabled in sovereign mode.
- **Sign-in:** email and password only (with optional TOTP two-factor authentication). OAuth providers are not available on self-hosted installs.
- **Primary URL:** Westara binds authentication callbacks to one Primary URL at a time; signing in through a different address can fail until Primary URL is updated.
- **Re-enabling accounts:** re-enabling a previously disabled account restores password sign-in, but does not restore revoked MCP connector grants; connectors must be reconnected manually.
- **Downgrades:** downgrading to an earlier package version is blocked; rolling back requires restoring a pre-upgrade StartOS backup onto the previous package version.

---

## Quick Reference for AI Consumers

```yaml
package_id: westara
image: westara
architectures: [x86_64]
subcontainers: [postgres-sub, prepare-db-sub, westara-sub, cron-sub]
volumes:
  db: /var/lib/postgresql
  main: store.json
file_models:
  - store.json
startos_managed_env_vars:
  - DATABASE_URL
  - DATABASE_URL_UNPOOLED
  - NEXTAUTH_URL
  - AUTH_URL
  - NEXTAUTH_SECRET
  - AUTH_SECRET
  - CRON_SECRET
  - INTEGRATION_SECRETS_KEY
  - BOOK_SECRETS_KEY
  - INTERNAL_CRON_ENABLED
dependencies: none
interfaces:
  ui: { type: ui, port: 3003 }
actions:
  - set-primary-url
  - create-admin-account
  - add-household-member
  - list-accounts
  - reset-account-password
  - disable-account
  - check-health
tasks:
  - { action: set-primary-url, severity: important }
health_checks:
  - postgres
  - westara
  - cron
```
