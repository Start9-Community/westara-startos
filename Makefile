# overrides to s9pk.mk must precede the include statement
ARCHES := x86
include node_modules/@start9labs/start-sdk/s9pk.mk

postgres.oci.tar:
	./scripts/build-images.sh postgres

westara.oci.tar:
	./scripts/build-images.sh westara

.PHONY: images verify-packed
images: postgres.oci.tar westara.oci.tar

verify-packed: westara_x86_64.s9pk
	@echo "Verifying packed docs and manifest in westara_x86_64.s9pk..."
	@start-cli s9pk inspect westara_x86_64.s9pk manifest | jq -e '.packageRepo == "https://github.com/westara/westara-startos"' >/dev/null
	@start-cli s9pk inspect westara_x86_64.s9pk manifest | jq -e '.gitHash | (length > 0) and (endswith("-modified") | not)' >/dev/null
	@start-cli s9pk inspect westara_x86_64.s9pk cat README.md | diff -u README.md -
	@start-cli s9pk inspect westara_x86_64.s9pk cat instructions.md | diff -u instructions.md -
	@start-cli s9pk inspect westara_x86_64.s9pk cat LICENSE.md | diff -u LICENSE -
	@echo "Packed manifest, README.md, instructions.md, and LICENSE match repository."
