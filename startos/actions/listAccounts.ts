import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { requireSecrets, storeJson } from '../fileModels/store.json'
import { postgresDb, postgresOwnerUser, postgresPort } from '../utils'

type ListedUser = {
  email: string
  name: string | null
  two_factor_enabled: boolean
}

export const listAccounts = sdk.Action.withoutInput(
  'list-accounts',
  async ({ effects }) => ({
    name: i18n('List Accounts'),
    description: i18n(
      'List existing Westara accounts and their two-factor authentication (2FA) status.',
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  async ({ effects }) => {
    const store = await storeJson.read().once()
    const secrets = requireSecrets(store)
    const databaseUrlUnpooled = `postgresql://${postgresOwnerUser}:${secrets.postgresOwnerPassword}@127.0.0.1:${postgresPort}/${postgresDb}`

    const users = await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'main' },
      null,
      'list-accounts',
      async (sub) => {
        const res = await sub.exec(
          ['node', 'scripts/reset-captain-password.mjs', '--list', '--json'],
          {
            env: { DATABASE_URL_UNPOOLED: databaseUrlUnpooled },
            timeout: 15_000,
          },
        )
        if (res.exitCode !== 0) {
          const errText = String(res.stderr || res.stdout || '').trim()
          throw new Error(
            errText || `Failed to list accounts (exit ${res.exitCode})`,
          )
        }
        const parsed = JSON.parse(String(res.stdout)) as {
          users?: ListedUser[]
        }
        return parsed.users ?? []
      },
    )

    if (users.length === 0) {
      return {
        version: '1',
        title: i18n('Westara Accounts'),
        message: i18n(
          'No accounts exist yet. Run the action "Create Admin Account", or open Launch UI and visit /setup, to create the first admin account.',
        ),
        result: null,
      }
    }

    return {
      version: '1',
      title: i18n('Westara Accounts'),
      message: i18n('Accounts found in the local Westara database.'),
      result: {
        type: 'group',
        value: users.map((u) => ({
          type: 'single' as const,
          name: u.name ? `${u.name} (${u.email})` : u.email,
          description: null,
          value: u.two_factor_enabled ? i18n('2FA enabled') : i18n('2FA off'),
          copyable: false,
          qr: false,
          masked: false,
          launchable: false,
        })),
      },
    }
  },
)
