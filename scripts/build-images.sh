#!/usr/bin/env bash
# Build self-contained OCI image archives for StartOS packing.
# Works from a clean clone on any machine with Docker Buildx (local or remote).
#
# Usage:
#   ./scripts/build-images.sh all        # build both postgres.oci.tar and westara.oci.tar
#   ./scripts/build-images.sh postgres   # build postgres.oci.tar only
#   ./scripts/build-images.sh westara    # build westara.oci.tar only
#
# Environment overrides:
#   BUILDX_BUILDER  Docker Buildx builder name (optional; uses active builder if unset)
#   UPSTREAM_REPO   Upstream git URL (default: https://github.com/westara/westara.git)
#   UPSTREAM_REF    Upstream git tag or commit SHA (default: v1.1.27)
#   UPSTREAM_DIR    Use an existing local checkout of westara/westara instead of cloning
#   PLATFORM        Target OCI platform (default: linux/amd64)

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${1:-all}"
PLATFORM="${PLATFORM:-linux/amd64}"
POSTGRES_IMAGE="docker.io/library/postgres:16-alpine@sha256:e7642ac3e515e24afb33f63eb6a21f3326e4c0ae6110129f5ef206ee48502c93"
UPSTREAM_REPO="${UPSTREAM_REPO:-https://github.com/westara/westara.git}"
UPSTREAM_REF="${UPSTREAM_REF:-v1.1.27}"

BUILDX_ARGS=()
if [ -n "${BUILDX_BUILDER:-}" ]; then
  BUILDX_ARGS=(--builder "$BUILDX_BUILDER")
fi

build_postgres() {
  echo "Building postgres.oci.tar from ${POSTGRES_IMAGE} (${PLATFORM})..."
  printf 'FROM %s\n' "$POSTGRES_IMAGE" | docker buildx build "${BUILDX_ARGS[@]}" \
    --platform "$PLATFORM" \
    --provenance=false \
    --output "type=oci,dest=${REPO_ROOT}/postgres.oci.tar" \
    -
  ls -lh "${REPO_ROOT}/postgres.oci.tar"
}

build_westara() {
  local src_dir="${UPSTREAM_DIR:-}"
  local tmp_dir=""
  if [ -z "$src_dir" ]; then
    tmp_dir="$(mktemp -d)"
    trap 'rm -rf "$tmp_dir"' RETURN
    src_dir="$tmp_dir/westara"
    echo "Cloning ${UPSTREAM_REPO} at ${UPSTREAM_REF}..."
    if git clone --depth 1 --branch "$UPSTREAM_REF" "$UPSTREAM_REPO" "$src_dir" 2>/dev/null; then
      :
    else
      git clone "$UPSTREAM_REPO" "$src_dir"
      git -C "$src_dir" checkout "$UPSTREAM_REF"
    fi
  fi

  local commit version
  commit="$(git -C "$src_dir" rev-parse HEAD)"
  if [ -f "$src_dir/scripts/release-version.mjs" ]; then
    version="$(cd "$src_dir" && node scripts/release-version.mjs resolve)"
  elif [ -f "$src_dir/scripts/release-version.stamp" ]; then
    version="$(tr -d '[:space:]' < "$src_dir/scripts/release-version.stamp")"
  else
    version="${UPSTREAM_REF#v}"
  fi

  echo "Building westara.oci.tar (version=${version}, commit=${commit}, platform=${PLATFORM})..."
  docker buildx build "${BUILDX_ARGS[@]}" \
    --platform "$PLATFORM" \
    --provenance=false \
    -f "$src_dir/packaging/start9/Dockerfile" \
    --build-arg "WESTARA_GIT_COMMIT=${commit}" \
    --build-arg "WESTARA_VERSION=${version}" \
    --output "type=oci,dest=${REPO_ROOT}/westara.oci.tar" \
    "$src_dir"
  ls -lh "${REPO_ROOT}/westara.oci.tar"
}

case "$TARGET" in
  postgres) build_postgres ;;
  westara)  build_westara ;;
  all)      build_postgres; build_westara ;;
  *)
    echo "Usage: $0 [all|postgres|westara]" >&2
    exit 1
    ;;
esac
