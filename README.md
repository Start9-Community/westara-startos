# Westara for StartOS

[Westara](https://github.com/westara/westara) is a self-hosted app for household finances and net worth: accounts, budgets, portfolio and net worth in one place. This repository holds the **StartOS package** for Westara. It wraps the Westara app and a local PostgreSQL database into one service that you install on a Start9 server (or any StartOS device).

Your data stays on your server. Household fields are encrypted with keys that are created on your device and never leave it.

| | |
|---|---|
| Package id | `westara` |
| Package version | `1.1.24:0` (Westara `v1.1.24`) |
| StartOS | 0.4.x (built for 0.4.3, StartOS SDK 5.0.1) |
| Architecture | `x86_64` only |
| Memory | 2 GB RAM minimum |
| Licence | AGPL-3.0-only |

## Contents

- [Requirements](#requirements)
- [Install](#install)
- [First login](#first-login)
- [Actions](#actions)
- [Access from your LAN, Tor or a VPN](#access-from-your-lan-tor-or-a-vpn)
- [Backups and restore](#backups-and-restore)
- [Upgrades and rollback](#upgrades-and-rollback)
- [What runs inside the service](#what-runs-inside-the-service)
- [Build from source](#build-from-source)
- [Versioning](#versioning)
- [Security](#security)
- [Licence](#licence)
- [Support](#support)

## Requirements

- A Start9 server or other device running **StartOS 0.4.x**.
- **x86_64** CPU. There is no ARM build.
- At least **2 GB of RAM** for the service.
- About 250 MB of free disk space for the package, plus room for your data and backups.

## Install

1. Open the [Releases](https://github.com/westara/westara-startos/releases) page and download `westara_x86_64.s9pk` and `SHA256SUMS` from the release you want.
2. Check the download:
   ```bash
   sha256sum -c SHA256SUMS          # Linux
   shasum -a 256 westara_x86_64.s9pk # macOS: compare with the line in SHA256SUMS
   ```
   On Windows (PowerShell): `Get-FileHash .\westara_x86_64.s9pk -Algorithm SHA256`. Continue only if the values match.
3. In StartOS, open **System → Sideload a Service**, choose `westara_x86_64.s9pk`, and wait for the upload and install to finish.
4. Start Westara and wait until **Database**, **Web Interface** and **Scheduler** are green.

To update an existing install, sideload the newer `.s9pk` the same way. Your data and settings are kept. See [Upgrades and rollback](#upgrades-and-rollback).

## First login

Westara on StartOS has no default account or password. You create the first account yourself, and it becomes the household admin.

1. Open **Actions → Set Primary URL** and pick the address you will use to open Westara, for example its `.local` LAN address. Sign-in links use this address. Westara restarts to apply it.
2. Open **Actions → Create Admin Account**. Enter the admin email, and optionally a display name, base currency (EUR, USD, CHF or GBP) and timezone.
   - Leave both password fields empty to get a random password. It is shown **once**, so copy it before you close the result.
   - Or type your own password twice.
3. Open **Launch UI**, sign in with that email and password, and change the password if you like.

You can also create the first account at `/setup` in the web interface, but only while no account exists. Once any account exists, `/setup` redirects to the login page. **Create Admin Account** always works, so it is the recommended way.

Public sign-up is off by default. Invite other household members from inside Westara with a copyable invite link, or by email if you set up email delivery.

## Actions

All settings for the self-hosted service are under **Actions** on the Westara service page in StartOS.

| Action | What it does |
|---|---|
| **Set Primary URL** (`set-primary-url`) | Chooses the LAN, Tor or VPN address that Westara puts into sign-in links and redirects. Restarts Westara. |
| **Registration & Setup** (`configure-registration`) | Turns public sign-ups on or off (default: off, invite only). You can also set an optional one-time setup token that `/setup` asks for until the first account exists. Restarts Westara. |
| **Email Delivery (Resend)** (`configure-email`) | Optionally sets up outbound email with your own [Resend](https://resend.com) API key, a verified sender address and an optional Reply-To address. The API key is masked. Leave it empty to run without email; invites still work through copyable links. Generic SMTP is not supported. Restarts Westara. |
| **Create Admin Account** (`create-admin-account`) | Creates an admin account with its own household: email, optional display name, base currency, optional timezone, and either your own password or a generated one shown once. If accounts already exist, it adds another admin with a separate household. An email that is already in use is refused. |
| **List Accounts** (`list-accounts`) | Lists the accounts in your local database, sorted by email, and shows whether each has two-factor authentication (2FA) on. |
| **Reset Account Password** (`reset-account-password`) | Sets a new password for an existing account: a generated one shown once, or your own typed twice. It signs the account out everywhere, and can optionally clear 2FA if the authenticator was lost. |
| **Check Health** (`check-health`) | Checks `/api/health/ready` and reports the status of the environment, database, migrations and database role (row-level security). |

Passwords typed into or generated by these actions are never saved in the action history or written to the logs.

## Access from your LAN, Tor or a VPN

- **LAN:** use the address you chose as Primary URL. For the `https` address, your browser must trust your server's root certificate (see "Trusting your Root CA" in the StartOS documentation).
- **Tor or remote access:** install the Tor service on StartOS, or use a VPN such as Tailscale or WireGuard, then choose that address as Primary URL.
- Use one address at a time. Signing in at an address other than the Primary URL can fail.

## Backups and restore

- Create backups in StartOS under the service's **Backups**, or for the whole server.
- A Westara backup contains the **database** (as a PostgreSQL dump) and the **keys and settings** (`store.json`: database passwords, encryption keys, Primary URL, email settings).
- The encryption keys are created once at install and never shown or recreated. A restore brings back the same keys, so encrypted household fields stay readable. If the keys are missing, Westara refuses to start instead of creating new ones.
- A backup is as sensitive as the server itself. StartOS encrypts it with your backup password. Keep that password safe: without the backup and its password, encrypted data cannot be recovered.
- Test a restore once after your first backup.

## Upgrades and rollback

- **Upgrade:** download the newer `.s9pk`, check its SHA-256, and sideload it over the installed version. Do not uninstall first. On start, Westara applies any new database migrations automatically.
- **Before every upgrade:** create a StartOS backup of Westara.
- **Rollback:** StartOS does not allow downgrading to an older package version. To go back, restore the backup you made before the upgrade. Data created after that backup is not in it.

## What runs inside the service

| Process | Kind | Job |
|---|---|---|
| `postgres` | daemon | PostgreSQL 16.16 (pinned by digest), reachable only inside the service, volume `db` |
| `prepare-db` | once per start | creates the app database role, runs migrations, enforces row-level security |
| `westara` | daemon | the web app on port 3003; ready when `GET /api/health/ready` returns 200 |
| `cron` | daemon | price updates, alerts and clean-ups; Westara keeps working if it restarts |

Volumes: `main` holds `store.json` (generated secrets and service settings); `db` holds the PostgreSQL data.

The scheduler calls public price services on the internet. Nothing else leaves your server unless you connect a bank or broker yourself, or set up email delivery. There is no telemetry.

## Build from source

### Requirements

- Linux or macOS on any CPU that can run an amd64 build (`x86_64`, or ARM with emulation)
- [start-cli](https://docs.start9.com) 3.x
- Node.js 22 or newer with npm
- `make`, `jq`, `squashfs-tools`
- Docker with Buildx, able to build `linux/amd64` images
- `git`, `pnpm` 10 (via Corepack) for the Westara source export
- About 6 GB of free memory for the app build

No special build server is needed. Any local Docker Buildx builder works.

### 1. Get the Westara source

Clone [westara/westara](https://github.com/westara/westara) at the release tag you want to package, for example `v1.1.24`:

```bash
git clone --branch v1.1.24 --depth 1 https://github.com/westara/westara.git
cd westara
corepack enable
pnpm install --frozen-lockfile
```

If you work from the development repository, make a public export first and build from that folder:

```bash
pnpm oss:export --out ../westara-export
```

The export must report a clean leak scan.

### 2. Build the Westara image

From the Westara source (or export) folder:

```bash
docker buildx build --platform linux/amd64 --provenance=false \
  -f packaging/start9/Dockerfile \
  --build-arg WESTARA_GIT_COMMIT="$(git rev-parse HEAD 2>/dev/null || true)" \
  --output type=oci,dest=/path/to/westara-startos/westara.oci.tar .
```

**Version shown in the app.** The app shows its product version (About page, `/api/health`). The version is resolved in this order:

1. the build argument `WESTARA_VERSION` (for example `--build-arg WESTARA_VERSION=1.1.24`), if set;
2. git tags, in a git checkout;
3. `scripts/release-version.stamp`, written by `pnpm oss:export` into an export, which has no git tags;
4. otherwise the fallback `1.1.0`.

A public release checkout or a fresh export therefore shows the right version without extra flags. Pass `WESTARA_VERSION` only to override it.

If the output step fails while transferring the image, export an OCI folder instead (`--output type=oci,tar=false,dest=/path/to/oci`) and pack it: `tar -cf westara.oci.tar -C /path/to/oci oci-layout index.json blobs`.

### 3. Get the PostgreSQL image

The database image is pinned by digest. With Docker Buildx:

```bash
docker buildx build --platform linux/amd64 --provenance=false \
  --output type=oci,dest=postgres.oci.tar \
  - <<'EOF'
FROM docker.io/library/postgres@sha256:a21b89cba8b1d2fde2c32d6bf5b50d540ab370ac05e93dfc63ad36a8893341ae
EOF
```

Or with skopeo:

```bash
skopeo copy --override-os linux --override-arch amd64 \
  docker://docker.io/library/postgres@sha256:a21b89cba8b1d2fde2c32d6bf5b50d540ab370ac05e93dfc63ad36a8893341ae \
  oci-archive:postgres.oci.tar:postgres:16.16-alpine3.25
```

### 4. Pack the .s9pk

In this repository:

```bash
npm ci
npx tsc --noEmit
make x86          # writes westara_x86_64.s9pk
start-cli s9pk inspect westara_x86_64.s9pk manifest
sha256sum westara_x86_64.s9pk
```

Image archives, build output and `.s9pk` files are not committed.

## Versioning

Package versions have the form **`X.Y.Z:N`**:

- `X.Y.Z` is the Westara release in the package. It equals the upstream tag `vX.Y.Z` of [westara/westara](https://github.com/westara/westara).
- `N` is the wrapper revision. It starts at `0` for each Westara release and goes up when only this package changes (StartOS actions, settings, documentation) without a new Westara release.

Example: `1.1.24:0` is the first package of Westara `v1.1.24`; `1.1.24:1` would be a packaging-only update of the same release.

See [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

## Security

See [SECURITY.md](SECURITY.md) for the security model and how to report a vulnerability. Please do not open public issues for security problems.

## Licence

[AGPL-3.0-only](LICENSE), the same licence as [westara/westara](https://github.com/westara/westara).

## Support

- Questions and bug reports about the StartOS package: [issues](https://github.com/westara/westara-startos/issues)
- Questions and bug reports about the Westara app: [westara/westara issues](https://github.com/westara/westara/issues)
- Email: [support@westara.io](mailto:support@westara.io)
- Website: [westara.io](https://westara.io)

When you report a problem, include the StartOS version, the package version and the service logs. Never include passwords, backups or data exports.

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).
