# Contributing

Thanks for helping with the Westara StartOS package.

Found a security problem? Do not open an issue. Follow [SECURITY.md](SECURITY.md).

## Before you start

- **Package bugs** (install, actions, backups, upgrades): open an issue in this repository with the StartOS version, the package version and the service logs. Never include passwords, backups or exports.
- **App bugs** (the Westara interface, imports, reports): open an issue in [westara/westara](https://github.com/westara/westara/issues).
- **Small fixes:** open a pull request.
- **Larger changes:** open an issue first so we can agree on the approach.

## Development

See [Build from source](README.md#build-from-source). Before you open a pull request, run:

```bash
npm ci
npx tsc --noEmit
node node_modules/@start9labs/start-sdk/lint.mjs
npx prettier --check 'startos/**/*.ts'
```

User-facing strings exist in English and German (`startos/i18n/dictionaries`). Update both.

Never commit image archives, `.s9pk` files, `.env` files, keys or real financial data.
