import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { requireSecrets, storeJson } from '../fileModels/store.json'
import { postgresDb, postgresOwnerUser, postgresPort } from '../utils'
import { passwordChoice, scriptError } from './passwordChoice'

const { InputSpec, Value } = sdk

export const inputSpec = InputSpec.of({
  email: Value.text({
    name: i18n('Admin Email'),
    description: i18n(
      'Email address for the new admin account. It is marked as verified.',
    ),
    required: true,
    default: null,
    inputmode: 'email',
    placeholder: 'you@example.com',
  }),
  displayName: Value.text({
    name: i18n('Display Name (optional)'),
    description: i18n(
      'Leave empty to use the part of the email before "@". At most 80 characters.',
    ),
    required: false,
    default: null,
    placeholder: 'Alex',
  }),
  baseCurrency: Value.select({
    name: i18n('Base Currency'),
    description: i18n(
      "The household's base currency. You can change it later in Westara under Settings → Household.",
    ),
    default: 'EUR',
    values: { EUR: 'EUR', USD: 'USD', CHF: 'CHF', GBP: 'GBP' },
  }),
  timezone: Value.text({
    name: i18n('Timezone (optional)'),
    description: i18n(
      'IANA timezone, e.g. Europe/Berlin. Leave empty for Europe/Berlin.',
    ),
    required: false,
    default: null,
    placeholder: 'Europe/Berlin',
  }),
  password: Value.text({
    name: i18n('Password (optional)'),
    description: i18n(
      'Leave empty to generate a random 24-character password. Otherwise at least 10 characters, not a common password, not one repeated character, and must not contain the email name.',
    ),
    required: false,
    default: null,
    masked: true,
  }),
  confirmPassword: Value.text({
    name: i18n('Confirm Password'),
    description: i18n(
      'Repeat the password above. Leave empty when the password is empty.',
    ),
    required: false,
    default: null,
    masked: true,
  }),
})

type CreateResult = {
  ok: boolean
  email?: string
  displayName?: string
  baseCurrency?: string
  generated?: boolean
  password?: string
  error?: string
}

function parseJson(text: string): CreateResult | null {
  const lines = text.trim().split('\n').filter(Boolean)
  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      return JSON.parse(lines[i]) as CreateResult
    } catch {
      // keep looking for the JSON result line
    }
  }
  return null
}

export const createAdminAccount = sdk.Action.withInput(
  'create-admin-account',
  async ({ effects }) => ({
    name: i18n('Create Admin Account'),
    description: i18n(
      'Create a Westara admin account with its household directly, without the /setup page. Use it for the first account or to add another admin.',
    ),
    warning: i18n(
      'If accounts already exist, this adds another admin account with its own household. An email that is already used is refused. A generated password is shown ONCE in the result and never saved or logged.',
    ),
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => ({
    baseCurrency: 'EUR' as const,
  }),
  async ({ effects, input }) => {
    const email = input.email.trim().toLowerCase()
    if (!email) throw new Error(i18n('Enter an email address.'))
    const displayName = input.displayName?.trim() || ''
    const timezone = input.timezone?.trim() || ''
    const choice = passwordChoice(input.password, input.confirmPassword)

    const store = await storeJson.read().once()
    const secrets = requireSecrets(store)
    const databaseUrlUnpooled = `postgresql://${postgresOwnerUser}:${secrets.postgresOwnerPassword}@127.0.0.1:${postgresPort}/${postgresDb}`

    const args = [
      'node',
      'scripts/create-sovereign-admin.mjs',
      '--email',
      email,
    ]
    if (choice.kind === 'own') {
      // Separate argv element, never interpolated into a shell string.
      args.push('--password', choice.password)
    } else {
      args.push('--generate')
    }
    if (displayName) args.push('--name', displayName)
    args.push('--currency', input.baseCurrency)
    if (timezone) args.push('--timezone', timezone)
    args.push('--json')

    const typed = choice.kind === 'own' ? choice.password : undefined

    const parsed = await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'main' },
      null,
      'create-admin-account',
      async (sub) => {
        const res = await sub.exec(args, {
          env: { DATABASE_URL_UNPOOLED: databaseUrlUnpooled },
          timeout: 60_000,
        })
        const out = parseJson(String(res.stdout || ''))
        if (res.exitCode !== 0 || !out || out.ok !== true) {
          throw new Error(
            scriptError(
              out?.error,
              res.stderr,
              res.exitCode,
              typed,
              'Creating the admin account failed',
            ),
          )
        }
        return out
      },
    )

    const generated = choice.kind === 'generate'
    if (generated && !parsed.password) {
      throw new Error(
        i18n(
          'The account was created, but no generated password was returned. Use "Reset Account Password" to set one.',
        ),
      )
    }

    const rows = [
      {
        type: 'single' as const,
        name: i18n('Account'),
        description: null,
        value: parsed.email ?? email,
        copyable: true,
        qr: false,
        masked: false,
        launchable: false,
      },
      {
        type: 'single' as const,
        name: i18n('Display Name'),
        description: null,
        value: parsed.displayName ?? displayName,
        copyable: false,
        qr: false,
        masked: false,
        launchable: false,
      },
      {
        type: 'single' as const,
        name: i18n('Base Currency'),
        description: null,
        value: parsed.baseCurrency ?? input.baseCurrency,
        copyable: false,
        qr: false,
        masked: false,
        launchable: false,
      },
      generated
        ? {
            type: 'single' as const,
            name: i18n('Generated Password (shown once)'),
            description: null,
            value: parsed.password as string,
            copyable: true,
            qr: false,
            masked: true,
            launchable: false,
          }
        : {
            type: 'single' as const,
            name: i18n('Password'),
            description: null,
            value: i18n('Set to the password you entered (not shown).'),
            copyable: false,
            qr: false,
            masked: false,
            launchable: false,
          },
    ]

    return {
      version: '1',
      title: i18n('Admin Account Created'),
      message: generated
        ? i18n(
            'Copy the generated password now — it is shown once and never stored or logged. Then sign in at /login.',
          )
        : i18n(
            'Sign in at /login with the email and the password you entered.',
          ),
      result: { type: 'group', value: rows },
    }
  },
)
