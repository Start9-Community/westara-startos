# Westara on StartOS

## First setup

1. Start Westara and wait until **Database**, **Web Interface**, and **Scheduler** are green.
2. Open **Actions → Set Primary URL** and pick the address you will use to open Westara (for example your `.local` LAN address). Sign-in links and redirects use this address. Westara restarts to apply it.
3. Create the first account (it becomes the household admin): open **Actions → Create Admin Account**, enter the admin email, optionally a display name, the base currency and either your own password or none (a random one is generated and shown once). `/setup` in the web interface also works, but only while no account exists yet; afterwards it redirects to the login page.
4. Sign in and add your first account, or import a broker CSV under **Import**.

Public sign-up is off by default. Invite other household members from inside Westara using a copyable invite link (or optional Resend email).

## Self-host settings & actions

All self-host controls live under **Actions** on this StartOS service page:

- **Set Primary URL:** Choose the LAN, Tor, or VPN address Westara uses for sign-in links and callbacks. Restarts Westara.
- **Registration & Setup:** Turn public sign-ups (`REGISTRATION_ENABLED`) on or off (default: off / invite-only), and optionally set a one-time `/setup` token (`SOVEREIGN_SETUP_TOKEN`) before the first account is created. Restarts Westara.
- **Email Delivery (Resend):** Optionally configure outbound email with your Resend API key (`RESEND_API_KEY`, masked), verified sender address (`EMAIL_FROM`), and optional Reply-To (`EMAIL_REPLY_TO`). Leave empty to run without outbound email — household invites still work via copyable links. Generic SMTP is not supported by Westara. Restarts Westara.
- **Create Admin Account:** Create an admin account with its household directly from StartOS (email, optional display name, base currency EUR/USD/CHF/GBP, optional timezone). Leave the password empty to generate one, shown **once** and never saved or logged, or enter your own password twice. If accounts already exist, another admin with its own household is added; an email already in use is refused.
- **List Accounts:** View existing accounts in your local Westara database and whether 2FA is enabled.
- **Reset Account Password:** Generate a new random password, or enter your own password twice, for an existing account, revoke all active sessions, and optionally clear 2FA if you lost your authenticator. The new password is shown **once** in the action result and never saved or logged.
- **Check Health:** Run an on-demand check of `/api/health/ready` showing Environment, Database, Migrations, and RLS Role status.

**Base currency:** Westara does not use a server-wide default currency environment variable. Choose your household's base currency during `/setup` or change it anytime inside Westara under **Settings → Household**.

## Access

- **LAN:** use the address you chose as Primary URL. Your browser must trust your server's root CA for the `https` address (see StartOS docs, "Trusting your Root CA").
- **Tor or remote:** install the Tor service on StartOS, or use a VPN such as Tailscale, then choose that address as Primary URL. Use one address at a time; signing in at a different address than the Primary URL can fail.

## Background jobs

A scheduler runs inside the service: price updates, alerts and clean-ups. Its status is the **Scheduler** health check. If it stops, Westara keeps working and StartOS restarts the scheduler.

Price lookups call public price services on the internet. Nothing else leaves your server unless you connect a bank or broker yourself.

## Backups and keys

- A StartOS backup of Westara contains the **database** (as a PostgreSQL dump) and the **keys** (database passwords, encryption keys, and saved service settings in `store.json`).
- The encryption keys are created once on install and never shown. They are not re-created: a restore brings back the same keys, so encrypted fields stay readable.
- Keep your StartOS backup password safe. Without the backup, encrypted household fields cannot be recovered.
- Test a restore once after your first backup.

## Help

- Website and docs: https://westara.io
- Report a problem: the issue tracker of the Westara repository, or support@westara.io. Include the StartOS version and the service logs, never passwords or exports.
