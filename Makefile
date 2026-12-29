ARCHES := x86 arm
export WESTARA_GIT_COMMIT := $(shell git -C westara rev-parse HEAD)
# overrides to s9pk.mk must precede the include statement
include node_modules/@start9labs/start-sdk/s9pk.mk
