import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  primaryUrl: z.string().optional().catch(undefined),
  // Self-host settings persisted on volume main
  registrationEnabled: z.boolean().optional().catch(undefined),
  sovereignSetupToken: z.string().optional().catch(undefined),
  resendApiKey: z.string().optional().catch(undefined),
  emailFrom: z.string().optional().catch(undefined),
  emailReplyTo: z.string().optional().catch(undefined),
  // Generated once on install, never shown, never regenerated.
  // Losing BOOK_SECRETS_KEY or INTEGRATION_SECRETS_KEY makes encrypted fields unreadable.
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
      `Missing required Westara secrets in store.json (${missing.join(', ')}). Refusing to regenerate secrets because a new BOOK_SECRETS_KEY or INTEGRATION_SECRETS_KEY would make encrypted household fields unreadable. Restore volume 'main' from backup.`,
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
