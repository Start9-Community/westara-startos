# Westara on StartOS

## Documentation

- [Westara source and documentation](https://github.com/westara/westara)
- [Self-hosting guide](https://github.com/westara/westara/blob/main/docs/self-hosting.md)
- [Configuration reference](https://github.com/westara/westara/blob/main/docs/configuration.md)

## First setup

1. Start Westara and wait until **Database**, **Web Interface**, and **Scheduler** are green.
2. Open **Actions → Set Primary URL** and pick the address you will use to open Westara (for example your `.local` LAN address). Sign-in links and redirects use this address. Westara restarts to apply it.
3. Create the first account (it becomes the household owner): open **Actions → Create Admin Account**, enter the admin email, optionally a display name, the base currency, and either your own password or none (a random password is generated and shown once).
4. Open **Launch UI**, sign in at `/login`, and add your first account or import a bank or broker CSV under **Import**.

Accounts on a self-hosted install are created only by the server administrator. Self-hosted installs do not send outbound email.

## Managing accounts & actions

All self-host controls live under **Actions** on this StartOS service page:

- **Set Primary URL:** Choose the LAN, Tor, or VPN address Westara uses for sign-in links and callbacks. Restarts Westara.
- **Create Admin Account:** Create an admin account with its own household (email, optional display name, base currency EUR/USD/CHF/GBP, optional timezone). Leave both password fields empty to generate a random password shown **once** and never saved or logged, or enter your own password twice.
- **Add Household Member:** Create a login and add it to an existing household as Member, Admin, or Viewer (up to 6 people per household, owner included). Leave the household field empty when only one household exists on this server.
- **List Accounts:** View existing accounts in your local Westara database and whether two-factor authentication (2FA) is enabled.
- **Reset Account Password:** Generate a new random password or enter your own password twice for an existing account, revoke all active sessions, and optionally clear 2FA if you lost your authenticator.
- **Disable / Re-enable Account:** Turn a login off without deleting any household data (signs out active sessions and revokes MCP grants), or turn it back on. Re-enabling does not restore earlier MCP grants; reconnect them after signing in. The last enabled household owner or admin cannot be disabled.
- **Check Health:** Run an on-demand check of `/api/health/ready` showing Environment, Database, Migrations, and RLS Role status.

**Base currency:** Choose your household's base currency when creating the admin account, or change it anytime inside Westara under **Settings → Household**.

## Access

- **LAN:** use the address you chose as Primary URL. Your browser must trust your server's root CA for the `https` address (see StartOS docs, "Trusting your Root CA").
- **Tor or remote:** install the Tor service on StartOS, or use a VPN such as Tailscale, then choose that address as Primary URL. Use one address at a time; signing in at a different address than the Primary URL can fail.

## Background jobs

A scheduler runs inside the service for price updates, alerts, and clean-ups. Its status appears under the **Scheduler** health check. If it stops, Westara keeps working and StartOS restarts the scheduler.

Price lookups call public price services on the internet. Nothing else leaves your server unless you connect a bank or broker yourself.

## Backups and keys

- A StartOS backup of Westara contains the **database** (as a PostgreSQL dump) and the **keys** (database passwords, encryption keys, and the Primary URL in `store.json`).
- The encryption keys are created once on install and never shown. They are not re-created: a restore brings back the same keys, so encrypted fields stay readable.
- Keep your StartOS backup password safe. Without the backup, encrypted household fields cannot be recovered.
- Test a restore once after your first backup.

## Help

- Package issues: https://github.com/westara/westara-startos/issues
- App source and issues: https://github.com/westara/westara/issues
- Website: https://westara.io
- Support email: support@westara.io (include your StartOS version and service logs, never passwords or exports)
