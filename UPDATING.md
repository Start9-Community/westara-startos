# Updating the upstream version

Westara comes from the published image `ghcr.io/westara/westara`. PostgreSQL is a separate image.

## Determining the upstream version

### Westara

The pin is `images.main.source.dockerTag` in `startos/manifest/index.ts`.

```bash
gh release view -R westara/westara --json tagName -q .tagName
```

### PostgreSQL

The pin is `images.postgres.source.dockerTag` in `startos/manifest/index.ts`. Stay on major version 16: a data directory written by one major version does not open in another.

```bash
curl -s 'https://hub.docker.com/v2/repositories/library/postgres/tags?page_size=25&name=16.' | jq -r '.results[].name'
```

## Applying the bump

### Westara

Pin the release tag, without its leading `v`, with its multi-arch digest:

```bash
docker buildx imagetools inspect ghcr.io/westara/westara:<new version> --format '{{.Manifest.Digest}}'
```

Then compare the two tags in a clone of <https://github.com/westara/westara> for what the package depends on:

- `packaging/start9/`: the bundled scripts and the settings in `docker-compose.image.yml`.
- `scripts/{create-sovereign-admin,add-household-member,reset-captain-password,disable-account}*`: the options and JSON output the actions in `startos/actions/` use.
- `docs/self-hosting.md` § What your server contacts: `instructions.md` lists the same services.
- `LICENSE`: the package's `LICENSE` is a copy.

### PostgreSQL

Pin the exact `16.x-alpine` tag with its multi-arch digest:

```bash
docker buildx imagetools inspect postgres:16.<minor>-alpine --format '{{.Manifest.Digest}}'
```
