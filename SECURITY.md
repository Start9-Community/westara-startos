# Security policy

Westara stores people's financial data, so we take reports seriously.

## Reporting a vulnerability

**Please do not open a public issue.**

Report it privately through GitHub: open the **Security** tab of [westara/westara-startos](https://github.com/westara/westara-startos/security) (or of [westara/westara](https://github.com/westara/westara/security) for the app) and choose **Report a vulnerability**. Only the maintainers can see the report.

If you cannot use GitHub, email **support@westara.io** with "Security" in the subject.

Please include:

- what an attacker could do, and what they would need first (an account, network access)
- steps to reproduce, or a proof of concept
- the package version and StartOS version you tested

## Security model

### Secrets

- Created once at install inside the service: PostgreSQL owner password, app database role password, session secret, scheduler secret, and two 32-byte encryption keys.
- Stored only in `store.json` on volume `main`. Never shown in the interface, never logged, never regenerated.
- If a secret is missing after a restore, the service refuses to start with a clear error instead of creating new keys. New keys would make encrypted fields unreadable.

### Data

- PostgreSQL listens on `127.0.0.1` inside the service only.
- The app connects as a database role with row-level security forced on every tenant table. Migrations run as the owner role in a separate step.
- Household fields are encrypted (AES-256-GCM, one envelope per household).
- Accounts are created only by the server administrator via StartOS Actions (**Create Admin Account** and **Add Household Member**). Self-service registration is disabled in sovereign mode.

### Passwords set through actions

Generated or typed passwords from **Create Admin Account**, **Add Household Member**, and **Reset Account Password** are not stored or logged. A generated password is shown once in the action result.

### Backups

A backup contains a PostgreSQL dump plus volume `main`. It is as sensitive as the server: it holds the data and the keys. StartOS encrypts it with the backup password.

### Network

Outbound calls: public price services, and any bank or broker connection you enable. Self-hosted installs send no outbound email and no telemetry.
