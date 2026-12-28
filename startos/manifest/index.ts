import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'westara',
  title: 'Westara',
  license: 'AGPL-3.0-only',
  packageRepo: 'https://github.com/Start9-Community/westara-startos',
  upstreamRepo: 'https://github.com/westara/westara',
  marketingUrl: 'https://westara.io',
  donationUrl: null,
  description: { short, long },
  volumes: ['main', 'db'],
  hardwareRequirements: {
    ram: 2 * 1024 ** 3,
  },
  images: {
    main: {
      source: {
        dockerBuild: {
          workdir: './westara',
          dockerfile: './westara/packaging/start9/Dockerfile',
          buildArgs: { WESTARA_GIT_COMMIT: { env: 'WESTARA_GIT_COMMIT' } },
        },
      },
      arch: ['x86_64', 'aarch64'],
    },
    postgres: {
      source: {
        dockerTag:
          'postgres:16.16-alpine@sha256:e7642ac3e515e24afb33f63eb6a21f3326e4c0ae6110129f5ef206ee48502c93',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
