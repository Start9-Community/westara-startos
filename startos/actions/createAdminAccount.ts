import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { runAccountScript } from '../utils'

const { InputSpec, Value } = sdk

export const createAdminAccount = sdk.Action.withInput(
  'create-admin-account',
  async () => ({
    name: i18n('Create Admin Account'),
    description: i18n(
      'Create an administrator with a new household of their own. To give someone access to an existing household, use Add Household Member.',
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: i18n('Accounts'),
    visibility: 'enabled',
  }),
  InputSpec.of({
    email: Value.text({
      name: i18n('Email'),
      description: i18n('Used only to sign in. Westara sends no email.'),
      required: true,
      default: null,
      inputmode: 'email',
      placeholder: 'you@example.com',
    }),
    displayName: Value.text({
      name: i18n('Display Name'),
      description: i18n('Defaults to the part of the email before the @.'),
      required: false,
      default: null,
      maxLength: 80,
    }),
    baseCurrency: Value.select({
      name: i18n('Base Currency'),
      description: i18n('You can change this later in Westara.'),
      default: 'EUR',
      values: { EUR: 'EUR', USD: 'USD', CHF: 'CHF', GBP: 'GBP' },
    }),
    timezone: Value.text({
      name: i18n('Time Zone'),
      description: i18n(
        'For example Europe/Berlin or America/New_York. You can change this later in Westara.',
      ),
      required: true,
      default: 'Europe/Berlin',
    }),
  }),
  async () => {},
  async ({ effects, input }) => {
    const { email, password } = await runAccountScript<{
      email: string
      password: string
    }>(effects, 'create-sovereign-admin', [
      '--email',
      input.email,
      '--generate',
      '--currency',
      input.baseCurrency,
      '--timezone',
      input.timezone,
      ...(input.displayName ? ['--name', input.displayName] : []),
    ])

    return {
      version: '1',
      title: i18n('Admin Account Created'),
      message: i18n(
        'Save this password now, it is not shown again. You can change it in Westara after signing in.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Email'),
            description: null,
            value: email,
            masked: false,
            copyable: true,
            qr: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Password'),
            description: null,
            value: password,
            masked: true,
            copyable: true,
            qr: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
