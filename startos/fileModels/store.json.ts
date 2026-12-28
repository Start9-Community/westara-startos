import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  primaryUrl: z.string().optional().catch(undefined),
  postgresOwnerPassword: z.string().optional().catch(undefined),
  captainAppPassword: z.string().optional().catch(undefined),
  nextauthSecret: z.string().optional().catch(undefined),
  cronSecret: z.string().optional().catch(undefined),
  integrationSecretsKey: z.string().optional().catch(undefined),
  bookSecretsKey: z.string().optional().catch(undefined),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.main, subpath: 'store.json' },
  shape,
)

export type WestaraSecrets = {
  postgresOwnerPassword: string
  captainAppPassword: string
  nextauthSecret: string
  cronSecret: string
  integrationSecretsKey: string
  bookSecretsKey: string
}

export function requireSecrets(
  store: z.infer<typeof shape> | null | undefined,
): WestaraSecrets {
  const requiredKeys: (keyof WestaraSecrets)[] = [
    'postgresOwnerPassword',
    'captainAppPassword',
    'nextauthSecret',
    'cronSecret',
    'integrationSecretsKey',
    'bookSecretsKey',
  ]
  const missing = requiredKeys.filter((k) => !store?.[k])
  if (missing.length > 0) {
    throw new Error(
      `Missing from store.json: ${missing.join(', ')}. New keys could not read the encrypted data, so none were generated. Restore Westara from a backup.`,
    )
  }
  return {
    postgresOwnerPassword: store!.postgresOwnerPassword!,
    captainAppPassword: store!.captainAppPassword!,
    nextauthSecret: store!.nextauthSecret!,
    cronSecret: store!.cronSecret!,
    integrationSecretsKey: store!.integrationSecretsKey!,
    bookSecretsKey: store!.bookSecretsKey!,
  }
}
