import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { requireSecrets, storeJson } from '../fileModels/store.json'
import { postgresDb, postgresOwnerUser, postgresPort } from '../utils'
import { scriptError } from './passwordChoice'

const { InputSpec, Value } = sdk

export const inputSpec = InputSpec.of({
  email: Value.text({
    name: i18n('Account Email'),
    description: i18n(
      'Email address of the existing Westara account (run "List Accounts" to check).',
    ),
    required: true,
    default: null,
    inputmode: 'email',
    placeholder: 'member@example.com',
  }),
  mode: Value.select({
    name: i18n('Action'),
    description: i18n(
      'Disable blocks sign-in and revokes active sessions and MCP grants without deleting data. Re-enable restores sign-in with the previous password.',
    ),
    default: 'disable',
    values: {
      disable: i18n('Disable account'),
      enable: i18n('Re-enable account'),
    },
  }),
})

type DisableResult = {
  ok: boolean
  email?: string
  disabled?: boolean
  changed?: boolean
  error?: string
}

function parseJson(text: string): DisableResult | null {
  const lines = text.trim().split('\n').filter(Boolean)
  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      return JSON.parse(lines[i]) as DisableResult
    } catch {
      // keep looking for the JSON result line
    }
  }
  return null
}

export const disableAccount = sdk.Action.withInput(
  'disable-account',
  async () => ({
    name: i18n('Disable / Re-enable Account'),
    description: i18n(
      'Turn an existing Westara login off without deleting its data, or turn a disabled login back on.',
    ),
    warning: i18n(
      'Disabling signs the account out everywhere and revokes its MCP grants. The last enabled household owner or admin cannot be disabled. Re-enabling does not restore previous MCP grants.',
    ),
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => ({
    mode: 'disable' as const,
  }),
  async ({ effects, input }) => {
    const email = input.email.trim().toLowerCase()
    if (!email) throw new Error(i18n('Enter an email address.'))
    const enable = input.mode === 'enable'

    const store = await storeJson.read().once()
    const secrets = requireSecrets(store)
    const databaseUrlUnpooled = `postgresql://${postgresOwnerUser}:${secrets.postgresOwnerPassword}@127.0.0.1:${postgresPort}/${postgresDb}`

    const args = ['node', 'scripts/disable-account.mjs', '--email', email]
    if (enable) args.push('--enable')
    args.push('--json')

    const parsed = await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'main' },
      null,
      'disable-account',
      async (sub) => {
        const res = await sub.exec(args, {
          env: {
            DATABASE_URL_UNPOOLED: databaseUrlUnpooled,
            DEPLOYMENT_MODE: 'sovereign',
          },
          timeout: 30_000,
        })
        const out = parseJson(String(res.stdout || ''))
        if (res.exitCode !== 0 || !out || out.ok !== true) {
          throw new Error(
            scriptError(
              out?.error,
              res.stderr,
              res.exitCode,
              undefined,
              'Updating the account status failed',
            ),
          )
        }
        return out
      },
    )

    const isDisabled = parsed.disabled === true
    const changed = parsed.changed === true

    return {
      version: '1',
      title: isDisabled ? i18n('Account Disabled') : i18n('Account Enabled'),
      message: !changed
        ? isDisabled
          ? i18n('This account was already disabled. Nothing was changed.')
          : i18n('This account was already enabled. Nothing was changed.')
        : isDisabled
          ? i18n(
              'The account is now disabled. Active sessions and MCP grants were revoked; household data is kept.',
            )
          : i18n(
              'The account is enabled again and can sign in with its previous password. Any MCP connectors must be reconnected.',
            ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Account'),
            description: null,
            value: parsed.email ?? email,
            copyable: true,
            qr: false,
            masked: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Status'),
            description: null,
            value: isDisabled ? i18n('Disabled') : i18n('Enabled'),
            copyable: false,
            qr: false,
            masked: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Changed'),
            description: null,
            value: changed ? i18n('Yes') : i18n('No'),
            copyable: false,
            qr: false,
            masked: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
