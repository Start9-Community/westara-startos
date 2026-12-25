# Changelog

All notable changes to the Westara StartOS package are documented here.

## 1.1.27:0

- Upstream Westara 1.1.27: sovereign sign-up lockdown (admin-created accounts only, email/password sign-in only, outbound Resend email disabled).
- Removed StartOS actions `configure-registration` and `configure-email`.
- Added StartOS actions `add-household-member` and `disable-account` (disable and re-enable) with English and German translations.
- Added `store.json` upgrade migration dropping legacy keys (`registrationEnabled`, `sovereignSetupToken`, `resendApiKey`, `emailFrom`, `emailReplyTo`) while keeping all secrets intact.
- Self-contained clean-clone image build script (`scripts/build-images.sh`) with digest-pinned PostgreSQL 16 Alpine image.
- Added GitHub Actions CI (`.github/workflows/build.yml`), `AGENTS.md`, `UPDATING.md`, `make verify-packed`, and Start9 Community Registry conformance updates to `README.md` and `instructions.md`.

## 1.1.24:0

- First public release of `westara/westara-startos` (x86_64 sideload `.s9pk`).
- Upstream Westara 1.1.24: depot sell net proceeds and 6 price decimals, depot event Copy opens prefilled form, strict depot CSV matching and duplicate preview, Deutsche Bank and Postbank CSV profiles, manual account full IBAN for CAMT matching, self-host feedback and BTC/LN tips.

## 1.1.3:0

- Upstream Westara 1.1.3: CAMT closing-balance default, performance passes, and in-app product version reporting.

## 1.1.1:0

- Added `create-admin-account` action and custom password option on `reset-account-password`.

## 1.1.0:0

- Added self-host actions and health checks.

## 1.0.0:0

- Initial internal StartOS package.
