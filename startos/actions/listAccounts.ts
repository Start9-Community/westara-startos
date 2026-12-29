import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { accountLabel, getAccounts } from '../utils'

export const listAccounts = sdk.Action.withoutInput(
  'list-accounts',
  async () => ({
    name: i18n('List Accounts'),
    description: i18n(
      'Show every account, whether it can sign in, and whether it uses two-factor authentication',
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: i18n('Accounts'),
    visibility: 'enabled',
  }),
  async ({ effects }) => {
    const accounts = await getAccounts(effects)
    return {
      version: '1',
      title: i18n('Accounts'),
      message: accounts.length
        ? null
        : i18n('No accounts yet. Run Create Admin Account to add the first.'),
      result: accounts.length
        ? {
            type: 'group',
            value: accounts.map((account) => ({
              type: 'single',
              name: accountLabel(account),
              description: account.two_factor_enabled
                ? i18n('Two-factor authentication is on')
                : i18n('Two-factor authentication is off'),
              value: account.disabled ? i18n('Disabled') : i18n('Enabled'),
              masked: false,
              copyable: false,
              qr: false,
              launchable: false,
            })),
          }
        : null,
    }
  },
)
