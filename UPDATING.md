# Updating the upstream version

Westara comes from the published image `ghcr.io/westara/westara`, pinned by tag and digest in `images.main.source.dockerTag` in `startos/manifest/index.ts`. The `westara/` git submodule is kept for the upstream source that matches that image (the root `LICENSE` links to it) and should point at the same release tag. PostgreSQL is a separate image.

## Determining the upstream version

### Westara

```bash
gh release view -R westara/westara --json tagName -q .tagName
git -C westara describe --tags --exact-match HEAD
```

### PostgreSQL

The pin is `images.postgres.source.dockerTag` in `startos/manifest/index.ts`. Stay on major version 16: a data directory written by one major version does not open in another.

```bash
curl -s 'https://hub.docker.com/v2/repositories/library/postgres/tags?page_size=25&name=16.' | jq -r '.results[].name'
```

## Applying the bump

### Westara

```bash
# 1. Pin the published image and its multi-arch digest
docker buildx imagetools inspect ghcr.io/westara/westara:<new version> --format '{{.Manifest.Digest}}'
#    then set images.main.source.dockerTag to ghcr.io/westara/westara:<new version>@sha256:<digest>

# 2. Point the submodule at the same release
git -C westara fetch --tags
git -C westara checkout v<new version>
git add westara
```

Then compare the two tags for what the package depends on:

- `packaging/start9/`: the bundled scripts and the settings in `docker-compose.image.yml`.
- `scripts/{create-sovereign-admin,add-household-member,reset-captain-password,disable-account}*`: the options and JSON output the actions in `startos/actions/` use.
- `docs/self-hosting.md` § What your server contacts: `instructions.md` lists the same services.

### PostgreSQL

Pin the exact `16.x-alpine` tag with its multi-arch digest:

```bash
docker buildx imagetools inspect postgres:16.<minor>-alpine --format '{{.Manifest.Digest}}'
```
