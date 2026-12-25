import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { requireSecrets, storeJson } from '../fileModels/store.json'
import { postgresDb, postgresOwnerUser, postgresPort } from '../utils'
import { passwordChoice, scriptError } from './passwordChoice'

const { InputSpec, Value } = sdk

export const inputSpec = InputSpec.of({
  email: Value.text({
    name: i18n('Member Email'),
    description: i18n(
      'Email address for the new household member. It is marked as verified.',
    ),
    required: true,
    default: null,
    inputmode: 'email',
    placeholder: 'member@example.com',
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
  role: Value.select({
    name: i18n('Household Role'),
    description: i18n(
      'Permission level in the household. Member can edit accounts and transactions; Admin can also manage household settings; Viewer is read-only.',
    ),
    default: 'member',
    values: {
      member: i18n('Member'),
      admin: i18n('Admin'),
      viewer: i18n('Viewer'),
    },
  }),
  household: Value.text({
    name: i18n('Household (optional)'),
    description: i18n(
      'Household ID or owner email. Leave empty when only one household exists on this server.',
    ),
    required: false,
    default: null,
    placeholder: 'owner@example.com',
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

type AddMemberResult = {
  ok: boolean
  status?: 'created' | 'already_member'
  email?: string
  displayName?: string
  householdId?: string
  role?: string
  generated?: boolean
  password?: string
  error?: string
}

function parseJson(text: string): AddMemberResult | null {
  const lines = text.trim().split('\n').filter(Boolean)
  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      return JSON.parse(lines[i]) as AddMemberResult
    } catch {
      // keep looking for the JSON result line
    }
  }
  return null
}

export const addHouseholdMember = sdk.Action.withInput(
  'add-household-member',
  async () => ({
    name: i18n('Add Household Member'),
    description: i18n(
      'Create a login and add it to an existing Westara household (up to 6 people per household, owner included).',
    ),
    warning: i18n(
      'A generated password is shown ONCE in the result and never saved or logged. Re-running for someone already in the household leaves their account and password unchanged.',
    ),
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => ({
    role: 'member' as const,
  }),
  async ({ effects, input }) => {
    const email = input.email.trim().toLowerCase()
    if (!email) throw new Error(i18n('Enter an email address.'))
    const displayName = input.displayName?.trim() || ''
    const household = input.household?.trim() || ''
    const choice = passwordChoice(input.password, input.confirmPassword)

    const store = await storeJson.read().once()
    const secrets = requireSecrets(store)
    const databaseUrlUnpooled = `postgresql://${postgresOwnerUser}:${secrets.postgresOwnerPassword}@127.0.0.1:${postgresPort}/${postgresDb}`

    const args = [
      'node',
      'scripts/add-household-member.mjs',
      '--email',
      email,
      '--role',
      input.role,
    ]
    if (choice.kind === 'own') {
      args.push('--password', choice.password)
    } else {
      args.push('--generate')
    }
    if (displayName) args.push('--name', displayName)
    if (household) args.push('--household', household)
    args.push('--json')

    const typed = choice.kind === 'own' ? choice.password : undefined

    const parsed = await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'main' },
      null,
      'add-household-member',
      async (sub) => {
        const res = await sub.exec(args, {
          env: {
            DATABASE_URL_UNPOOLED: databaseUrlUnpooled,
            DEPLOYMENT_MODE: 'sovereign',
          },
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
              'Adding the household member failed',
            ),
          )
        }
        return out
      },
    )

    if (parsed.status === 'already_member') {
      return {
        version: '1',
        title: i18n('Already a Household Member'),
        message: i18n(
          'This email is already a member of the household. Nothing was changed and the existing password stays.',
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
              name: i18n('Household Role'),
              description: null,
              value: parsed.role ?? input.role,
              copyable: false,
              qr: false,
              masked: false,
              launchable: false,
            },
          ],
        },
      }
    }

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
        name: i18n('Household Role'),
        description: null,
        value: parsed.role ?? input.role,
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
      title: i18n('Household Member Added'),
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
