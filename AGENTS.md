# AGENTS.md — Developing and Building westara-startos

This file is for developers and AI agents changing or building this StartOS package. For how the service behaves at runtime, read `instructions.md` and `README.md` first; nothing in those files is repeated here.

## Prerequisites

- Node.js 22+ and npm
- Docker with Buildx (local OCI-capable builder or remote BuildKit builder via `BUILDX_BUILDER`)
- `start-cli` (StartOS CLI matching the SDK in `package.json`)
- `jq` and `git`

## Build from a clean clone

The build is self-contained. `Makefile` invokes `scripts/build-images.sh` automatically when `postgres.oci.tar` or `westara.oci.tar` is missing.

1. Install dependencies and run static checks:
   ```bash
   npm ci
   npx tsc --noEmit
   node node_modules/@start9labs/start-sdk/lint.mjs
   npx prettier --config node_modules/@start9labs/start-sdk/prettier.config.json --check startos
   ```
2. Build the x86_64 `.s9pk` (clones upstream `westara/westara` at the configured release tag `v1.1.27` and pulls the digest-pinned PostgreSQL image):
   ```bash
   make x86
   ```
   To build from an existing local checkout of `westara/westara` (for example, before an upstream tag is published):
   ```bash
   git clone --branch v1.1.27 https://github.com/westara/westara.git ../westara
   UPSTREAM_DIR=../westara make x86
   ```
   To use a remote BuildKit builder:
   ```bash
   BUILDX_BUILDER=kiln make x86
   ```
3. Verify the packed manifest and docs match the repository:
   ```bash
   make verify-packed
   ```
4. Generate checksums for release assets:
   ```bash
   sha256sum westara_x86_64.s9pk > SHA256SUMS
   ```

## Release gitHash rule

`start-cli` embeds the current git commit SHA into `manifest.json` as `gitHash` (with a `-modified` suffix if the working tree is dirty). Always commit all wrapper changes before running `make x86` for a release, then run `make verify-packed` to confirm `gitHash` is a clean commit SHA and `packageRepo` is `https://github.com/westara/westara-startos`.

## Conventions

- **Tag format:** `v{upstream_version}_{wrapper_revision}` (e.g. `v1.1.27_0`), matching `current.ts` version `1.1.27:0`.
- **No version numbers in `README.md` or `instructions.md`.**
- **No secrets in repo or build logs.** Never commit `*.oci.tar`, `*.s9pk`, or `SHA256SUMS`.
- **Postgres image pin:** update the digest in `scripts/build-images.sh` when bumping PostgreSQL.
- **i18n:** every user-facing string in `startos/` must be wrapped in `i18n(...)` with matching keys in `startos/i18n/dictionaries/default.ts` and German translations in `startos/i18n/dictionaries/translations.ts`.
