<p align="center">
  <img src="icon.png" alt="Westara Logo" width="21%">
</p>

# Westara on StartOS

> Everything not listed in this document should behave the same as upstream
> Westara. If a feature, setting, or behavior is not mentioned here, the
> upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

Westara keeps a household's budget, investments and net worth in one place. The package runs [upstream](https://github.com/westara/westara) in its self-hosted mode beside a private PostgreSQL database and Westara's own job scheduler.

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

The package uses the published Westara image `ghcr.io/westara/westara` and the official PostgreSQL image, both unmodified and both for x86_64 and aarch64. `westara-sub` receives this server's root CA through `NODE_EXTRA_CA_CERTS`, so a wallet can use an explorer at one of the server's own `https://` addresses.

| Subcontainer     | Image      | Purpose                                                                      |
| ---------------- | ---------- | ---------------------------------------------------------------------------- |
| `postgres-sub`   | `postgres` | Database, with the image's own entrypoint                                    |
| `prepare-db-sub` | `main`     | On every start: creates the app's database role and runs upstream migrations |
| `westara-sub`    | `main`     | Web application                                                              |
| `cron-sub`       | `main`     | Scheduler that calls the web application's background jobs                   |

Account actions run upstream's command-line scripts in a temporary subcontainer of the `main` image.

## Volume and Data Layout

Two volumes hold everything that persists.

| Volume | Mounted at                             | Contents                                            |
| ------ | -------------------------------------- | --------------------------------------------------- |
| `db`   | `/var/lib/postgresql` (`postgres-sub`) | PostgreSQL data directory, in `data/`               |
| `main` | not mounted                            | `store.json`: generated secrets and the Primary URL |

The web application keeps no files of its own.

## File Models

The package owns one file, `store.json` on the `main` volume. Westara itself is configured only through environment variables, which are rebuilt from this file on every start.

| Key                                           | Set by                     | Purpose                                                                                                                                                   |
| --------------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `postgresOwnerPassword`, `captainAppPassword` | Install                    | The database owner, and the restricted role the app uses                                                                                                  |
| `nextauthSecret`                              | Install                    | Signs sessions                                                                                                                                            |
| `cronSecret`                                  | Install                    | Lets the scheduler call the web application                                                                                                               |
| `integrationSecretsKey`, `bookSecretsKey`     | Install                    | Encrypt stored API keys and watched wallets, and IBANs, payees and notes on accounts, bookings and budget plans. Amounts and names are stored unencrypted  |
| `primaryUrl`                                  | **Set Primary URL** action | The address given to Westara as its own                                                                                                                   |

The package generates secrets only when installing with no `store.json` and an empty `db` volume. A reinstall that keeps the volumes keeps the existing secrets. If a required secret is missing from existing data, restore a backup; a new key could not read the encrypted data. A hand edit survives and takes effect at the next start.

## Dependencies

None.

## Network Access and Interfaces

One interface serves everything. PostgreSQL listens only on `127.0.0.1` inside the service.

| Interface | Type | Port | Protocol | Purpose                   |
| --------- | ---- | ---- | -------- | ------------------------- |
| `ui`      | `ui` | 3003 | HTTP     | Westara's web application |

Westara accepts password sign-in at every `https://` address of the interface, whichever is the Primary URL. While the Primary URL is `https://`, session cookies are marked secure, so a browser on a plain `http://` address (a `.onion` one, for example) drops them and lands back on the login page. Until a Primary URL is chosen, or while the chosen one is unavailable, the package uses the server's preferred address. **Open UI** opens the same address.

Passkeys work only at that address, and only while it is an `https://` address with a hostname: Westara offers none for an IP address or a plain `http://` one. They belong to the hostname, so they stop working when it changes and work again when it changes back.

## Installation and First-Run Flow

A fresh install generates the secrets and leaves Westara with no accounts and no sign-up page, so nobody can claim it before the user does. Two tasks lead through setup. **Create Admin Account** needs the service running, so the service must be started first.

## Actions

Accounts exist only in the database, so every account action needs the service running. None of them restarts it.

- **Set Primary URL** — run to change the address in links Westara creates (TradingView webhooks) and the one where passkeys work, or to sign in at an `http://` address. Writes `primaryUrl` to `store.json` and restarts Westara.
- **Create Admin Account** — run for the first login, or for a second, separate household. Creates the user and a household they own, and returns the generated password once. Refuses an email that already exists, so a repeat changes nothing.
- **Add Household Member** — run to give another person access to an existing household. Returns the generated password once. A repeat for an existing member changes nothing; an email that belongs to another household is refused.
- **List Accounts** — read-only.
- **Reset Account Password** — run for a forgotten password or a lost authenticator. Replaces the password, ends every session of that account, and optionally removes two-factor authentication together with the account's passkeys. Without that option existing passkeys still sign in, so choose it when someone else may have had access. Each run generates another password. A disabled account stays disabled.
- **Disable or Enable Account** — disabling ends every session and keeps all data; enabling brings back the last password. Repeating either is harmless. Westara refuses to disable the last enabled owner or admin on the server, but does not protect the last one of each household.

## Tasks

Neither task keeps the service from starting.

| Task                     | Severity    | Raised                                                               | Cleared by                                                              |
| ------------------------ | ----------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Set Primary URL**      | `optional`  | While no address is chosen, or the chosen one is no longer available | Choosing an available address, or that address coming back              |
| **Create Admin Account** | `important` | Once, on a fresh install                                             | Running the action. It does not return, and neither a restore nor a reinstall that keeps the volumes raises it |

## Health Checks

Each check covers one daemon, and each daemon waits for the one before it.

| Check      | Probe                                          | Meaning of a failure                                                                                                                                          |
| ---------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `postgres` | `pg_isready`                                   | The database is not up; see the PostgreSQL lines in the service log                                                                                           |
| `westara`  | Upstream's readiness page, `/api/health/ready` | Settings, database connection, migrations or database role are wrong. It has a 60-second grace period. If it never starts, look for `[prepare-db]` in the log |
| `cron`     | The scheduler process is running               | Prices and alerts go stale while the rest works; see the `[cron]` lines, which name each job and whether it failed                                            |

## Backups and Restore

The database is dumped with `pg_dump` and replayed into a new cluster on restore; the files on the `db` volume are not copied. The `main` volume is copied whole. The backup therefore holds both the data and the keys that decrypt it. The app's database role is recreated on the first start after a restore. Nothing is excluded, and prices refresh on their own.

## Limitations and Differences

1. Password or passkey sign-in only: no Google or Apple sign-in, no magic links. This is upstream's self-hosted behavior.
2. The eToro, Interactive Brokers and WealthAPI connections and the MCP connector are switched on upstream by environment variables the package does not set.
3. Bitcoin wallets use upstream's public explorers, which fall back to one another, unless the user enters another explorer for a wallet. That one is used alone. The package does not set upstream's server-wide explorer variables (`BTC_ESPLORA_URL`, `XBT_ESPLORA_URL`, `BTC_ESPLORA_NO_PUBLIC_FALLBACK`).
4. New passwords are always checked against Have I Been Pwned. The package does not set `HIBP_BREACH_CHECK`, upstream's switch for it.
5. Daily jobs run on Berlin time, upstream's default.

---

## Quick Reference for AI Consumers

```yaml
package_id: westara
image: ghcr.io/westara/westara (published, digest-pinned)
architectures: [x86_64, aarch64]
subcontainers: [postgres-sub, prepare-db-sub, westara-sub, cron-sub]
volumes:
  db: /var/lib/postgresql
  main: not mounted
file_models:
  - store.json
startos_managed_env_vars:
  - DATABASE_URL
  - DATABASE_URL_UNPOOLED
  - HOSTNAME
  - NEXTAUTH_URL
  - AUTH_URL
  - NEXTAUTH_SECRET
  - AUTH_SECRET
  - CRON_SECRET
  - INTEGRATION_SECRETS_KEY
  - BOOK_SECRETS_KEY
  - INTERNAL_CRON_ENABLED
  - NODE_EXTRA_CA_CERTS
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
tasks:
  - { action: set-primary-url, severity: optional }
  - { action: create-admin-account, severity: important }
health_checks:
  - postgres
  - westara
  - cron
```
