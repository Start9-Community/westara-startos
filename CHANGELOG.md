# Changelog

All notable changes to the Westara StartOS package. Versions follow `X.Y.Z:N`: `X.Y.Z` is the Westara release (`vX.Y.Z`), `N` is the wrapper revision.

## 1.1.24:0

- Westara `v1.1.24`.
- Logbook: the depot sell form has a net proceeds field and keeps 6 price decimals; Copy on a depot event opens a prefilled form instead of saving a duplicate.
- Imports: depot CSV import routes trades only to the depot with the matching full number; the depot import preview names skipped duplicate rows; Deutsche Bank and Postbank CSV profiles; the English bank CSV balance placeholder uses the decimal comma.
- Manual accounts can store a full IBAN for the CAMT match, with Remove IBAN.
- Bank import: the newest CAMT closing balance sets the account balance by default on a unique full-IBAN match.
- Self-host: feedback by mail and BTC/LN tips.
- The app shows its product version (1.1.24).
- No database migrations compared with 1.1.3. StartOS actions and settings are unchanged.

## 1.1.3:0

- Westara `v1.1.3`. Not published as a StartOS release.
- CAMT closing balance default on import, English bank-balance placeholder fix, performance improvements.

## 1.1.1:0

- New action **Create Admin Account**: create the first or an additional admin with its household from StartOS, with your own password or a generated one shown once.
- **Reset Account Password** accepts your own password (typed twice); leave it empty to generate one.
- **List Accounts** fixed (sorted by email).

## 1.1.0:0

- New actions: **Registration & Setup**, **Email Delivery (Resend)**, **List Accounts**, **Reset Account Password**, **Check Health**.
- The internal Ops pages are disabled on self-hosted installs.

## 1.0.0:0

- First StartOS package of Westara (x86_64): local PostgreSQL 16, encrypted household fields, background scheduler for prices and alerts, and StartOS backups that include the database and the encryption keys.
