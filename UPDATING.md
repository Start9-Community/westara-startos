# Updating Westara for StartOS

Follow these steps when packaging a new upstream `westara/westara` release.

1. **Check the upstream release:** confirm the target tag `vX.Y.Z` exists on `https://github.com/westara/westara` and its public CI is green.
2. **Update the upstream ref:** set the default `UPSTREAM_REF` in `scripts/build-images.sh` (and the example tag in `AGENTS.md`) to `vX.Y.Z`.
3. **Update the version graph:**
   - Move the previous `startos/versions/current.ts` into `startos/versions/v_<old>.ts` and register it in `startos/versions/index.ts`.
   - Update `startos/versions/current.ts` to `X.Y.Z:0` with English and German release notes (no internal PR numbers) and any required `migrations.up` step.
4. **Update actions and docs (if changed):** keep `startos/actions/`, `startos/i18n/`, `README.md`, `instructions.md`, and `CHANGELOG.md` in sync with the upstream release.
5. **Check SDK currency:** compare `npm view @start9labs/start-sdk version` with `package.json`.
6. **Commit before packing:** commit all changes on a clean working tree so `manifest.gitHash` is a clean commit SHA.
7. **Build and verify:**
   ```bash
   rm -f westara.oci.tar westara_x86_64.s9pk
   make x86
   make verify-packed
   sha256sum westara_x86_64.s9pk > SHA256SUMS
   ```
8. **Test on StartOS:** back up first, sideload the new `.s9pk`, confirm all health checks are green, test any new or changed actions, and verify data integrity.
9. **Tag and publish:** tag the commit as `vX.Y.Z_0` (Start9 Git Tag Convention) and publish the release with `westara_x86_64.s9pk` and `SHA256SUMS`.
