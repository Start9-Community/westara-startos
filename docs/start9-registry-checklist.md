# Start9 Community Registry Pre-Publish Checklist — Westara 1.1.27:0

This document maps every item of Start9's Pre-Publish Checklist and Community Registry submission rules to concrete evidence for `westara/westara-startos` release `v1.1.27_0`.

## Summary

| Field | Value |
| --- | --- |
| Package ID | `westara` |
| Package Version | `1.1.27:0` |
| Git Tag | `v1.1.27_0` (`v{upstream_version}_{wrapper_revision}`) |
| Architecture | `x86_64` |
| License | `AGPL-3.0-only` (matches upstream `westara/westara` and packed `LICENSE.md`) |
| Upstream Source | `https://github.com/westara/westara` at `v1.1.27` (`806e09442abb74681f8532c948a5ca21c70e88cc`) |
| Upstream Public CI | `https://github.com/westara/westara/actions/runs/51792315429` (green) |
| Package CI (check: tsc, SDK lint, prettier, bundle) | `https://github.com/westara/westara-startos/actions/runs/51806647749` (green) |
| Package CI (clean-clone build + pack, x86_64) | `https://github.com/westara/westara-startos/actions/runs/51812345832` (green; CI uses a throwaway signing key, so its .s9pk hash differs from the signed release) |
| StartOS SDK | `@start9labs/start-sdk@5.0.1` (current npm release) |
| Security Contact | GitHub Private Vulnerability Reporting (enabled) and `support@westara.io` (`SECURITY.md`) |

## Pre-Publish Checklist Mapping

| # | Start9 Requirement | Status | Evidence |
| --- | --- | --- | --- |
| 1 | **SDK is current** | PASS | `package.json` pins `@start9labs/start-sdk` to `5.0.1`, matching `npm view @start9labs/start-sdk version`. |
| 2 | **Git Tag Convention followed** | PASS | Release tag `v1.1.27_0` follows `v{upstream}_{wrapper}` matching manifest version `1.1.27:0`. |
| 3 | **All checks pass (`tsc --noEmit`, lint, format, pack)** | PASS | `npx tsc --noEmit`, SDK `lint.mjs`, `prettier --check`, `make x86`, and `make verify-packed` all passed locally on 2026-12-25. GitHub Actions workflow `.github/workflows/build.yml` runs these checks on every push/PR and packs on release tags / manual dispatch. |
| 4 | **README is current, fixed headings, no version numbers** | PASS | `README.md` uses Start9's exact fixed heading order, opens every H2 with prose, documents all 7 current actions (`set-primary-url`, `create-admin-account`, `add-household-member`, `list-accounts`, `reset-account-password`, `disable-account`, `check-health`), contains zero version numbers, and uses absolute GitHub URLs. |
| 5 | **`instructions.md` has `## Documentation` bullets** | PASS | `instructions.md` opens with `## Documentation` linking upstream source, self-hosting guide, and configuration reference in `- [Title](URL)` format, and links `https://github.com/westara/westara-startos/issues` under Help. |
| 6 | **Packed docs & manifest parity** | PASS | `make verify-packed` confirmed byte-identical `README.md`, `instructions.md`, and `LICENSE.md` inside `westara_x86_64.s9pk`, `packageRepo = https://github.com/westara/westara-startos`, and a clean `gitHash` (no `-modified` suffix). |
| 7 | **Self-contained clean-clone build & digest-pinned DB** | PASS | `Makefile` + `scripts/build-images.sh` build `westara.oci.tar` from upstream source and `postgres.oci.tar` from digest-pinned `postgres:16-alpine@sha256:e7642ac3e515e24afb33f63eb6a21f3326e4c0ae6110129f5ef206ee48502c93`. `AGENTS.md` and `UPDATING.md` document the workflow. |
| 8 | **Localization (i18n)** | PASS | Complete `en_US` and `de_DE` translations in `startos/manifest/i18n.ts`, `startos/i18n/dictionaries/`, and `startos/versions/current.ts`. |
| 9 | **`SECURITY.md` contact** | PASS | Names GitHub Private Vulnerability Reporting (enabled on `westara/westara-startos` and `westara/westara`) and `support@westara.io`. |
| 10 | **End-to-end StartOS testing (including teardown & restore)** | PASS | Tested on our own Start9 server (StartOS 0.4.3, x86_64) on 2026-12-25 (Europe/Berlin). Details below. |

## End-to-End Test Log (2026-12-25, own Start9 server, StartOS 0.4.3)

1. **Upgrade install (`1.1.24:0` → `1.1.27:0`), 15:24–15:27 CET:** Sideloaded over `1.1.24:0` after verified `pg_dump` and StartOS backup. All 3 daemons (`postgres`, `westara`, `cron`) green; `check-health` OK (HTTP 200; env, db, migrations, RLS role OK); `/login` 200 with in-app version `1.1.27`; `/sign-up`, `/setup`, `/invite` return 404. Legacy `store.json` keys dropped; existing account and DB rows intact.
2. **New admin actions, 15:27–15:28 CET:**
   - `add-household-member`: created test member with generated 24-char password (masked, shown once); repeat call returned idempotent `Already a Household Member`.
   - `disable-account`: disabled test member (DB hash prefixed `!disabled!`, sessions/MCP grants revoked), then re-enabled cleanly. Test member removed afterwards.
3. **Backup, uninstall, fresh reinstall, and restore, 15:29–15:35 CET:**
   - Full StartOS backup of `1.1.27:0` completed (15:29:33 CET) and verified readable via `backup.target.info` (15:30:21 CET).
   - Uninstalled cleanly (15:30:21–15:30:36 CET).
   - Fresh sideload install of `1.1.27:0` (15:30:36–15:33:49 CET): started cleanly, all 3 health checks green, fresh empty database (`users=0`).
   - Uninstalled empty instance and restored from the verified backup (15:34:05–15:35:30 CET): all 3 daemons and `check-health` green, `list-accounts` and DB row counts (`users=1, households=1, household_members=1, accounts=1`) 100% matched pre-test state.
