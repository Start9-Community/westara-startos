import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { requireSecrets, storeJson } from '../fileModels/store.json'
import { postgresDb, postgresOwnerUser, postgresPort } from '../utils'
import { passwordChoice, scriptError } from './passwordChoice'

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
    placeholder: 'you@example.com',
  }),
  password: Value.text({
    name: i18n('New Password (optional)'),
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
  clearTwoFactor: Value.toggle({
    name: i18n('Also Clear Two-Factor Authentication (2FA)'),
    description: i18n(
      'Turn on only if you lost access to your authenticator app and recovery codes.',
    ),
    default: false,
  }),
})

type ResetResult = {
  ok: boolean
  email: string
  password?: string
  twoFactorCleared: boolean
}

export const resetAccountPassword = sdk.Action.withInput(
  'reset-account-password',
  async ({ effects }) => ({
    name: i18n('Reset Account Password'),
    description: i18n(
      'Set a new password for an existing Westara account: generate a random one, or enter your own. All active sessions are revoked.',
    ),
    warning: i18n(
      'Leave both password fields empty to generate a random password, shown ONCE in the result below and never saved or logged. A password you enter is never shown, saved or logged. Active sessions for this account will be signed out.',
    ),
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => ({
    clearTwoFactor: false,
  }),
  async ({ effects, input }) => {
    const email = input.email.trim().toLowerCase()
    const choice = passwordChoice(input.password, input.confirmPassword)
    const store = await storeJson.read().once()
    const secrets = requireSecrets(store)
    const databaseUrlUnpooled = `postgresql://${postgresOwnerUser}:${secrets.postgresOwnerPassword}@127.0.0.1:${postgresPort}/${postgresDb}`

    const args = [
      'node',
      'scripts/reset-captain-password.mjs',
      '--email',
      email,
    ]
    if (choice.kind === 'own') {
      // Separate argv element, never interpolated into a shell string.
      args.push('--password', choice.password)
    } else {
      args.push('--generate')
    }
    args.push('--json')
    if (input.clearTwoFactor) {
      args.push('--clear-2fa')
    }
    const typed = choice.kind === 'own' ? choice.password : undefined

    const parsed = await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'main' },
      null,
      'reset-password',
      async (sub) => {
        const res = await sub.exec(args, {
          env: { DATABASE_URL_UNPOOLED: databaseUrlUnpooled },
          timeout: 20_000,
        })
        if (res.exitCode !== 0) {
          throw new Error(
            scriptError(
              undefined,
              res.stderr,
              res.exitCode,
              typed,
              'Password reset failed',
            ),
          )
        }
        return JSON.parse(String(res.stdout)) as ResetResult
      },
    )

    const generated = choice.kind === 'generate'
    if (!parsed.ok || (generated && !parsed.password)) {
      throw new Error('Password reset did not return a generated password.')
    }

    return {
      version: '1',
      title: i18n('Password Reset Complete'),
      message: generated
        ? i18n(
            'Copy the generated password now — it is shown once and never stored or logged. All previous sessions have been revoked.',
          )
        : i18n(
            'The password is now the one you entered (not shown). All previous sessions have been revoked.',
          ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Account'),
            description: null,
            value: parsed.email,
            copyable: true,
            qr: false,
            masked: false,
            launchable: false,
          },
          generated
            ? {
                type: 'single',
                name: i18n('New Password (shown once)'),
                description: null,
                value: parsed.password as string,
                copyable: true,
                qr: false,
                masked: true,
                launchable: false,
              }
            : {
                type: 'single',
                name: i18n('Password'),
                description: null,
                value: i18n('Set to the password you entered (not shown).'),
                copyable: false,
                qr: false,
                masked: false,
                launchable: false,
              },
          {
            type: 'single',
            name: i18n('Two-Factor Cleared'),
            description: null,
            value: parsed.twoFactorCleared ? i18n('Yes') : i18n('No'),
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
