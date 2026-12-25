import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'westara',
  title: 'Westara',
  license: 'AGPL-3.0-only',
  packageRepo: 'https://github.com/westara/westara-startos',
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
      source: { ociLayout: { path: './westara.oci.tar' } },
      arch: ['x86_64'],
    },
    postgres: {
      source: { ociLayout: { path: './postgres.oci.tar' } },
      arch: ['x86_64'],
    },
  },
})
