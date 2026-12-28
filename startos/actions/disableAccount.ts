import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { accountLabel, getAccounts, runAccountScript } from '../utils'

const { InputSpec, Value } = sdk

export const disableAccount = sdk.Action.withInput(
  'disable-account',
  async () => ({
    name: i18n('Disable or Enable Account'),
    description: i18n(
      'Stop an account from signing in without deleting its data, or let it sign in again',
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: i18n('Accounts'),
    visibility: 'enabled',
  }),
  InputSpec.of({
    account: Value.dynamicSelect(async ({ effects }) => ({
      name: i18n('Account'),
      default: null,
      values: Object.fromEntries(
        (await getAccounts(effects)).map((a) => [a.email, accountLabel(a)]),
      ),
    })),
    mode: Value.select({
      name: i18n('Change'),
      description: i18n(
        'Disabling signs the account out everywhere. The last account that can manage a household cannot be disabled.',
      ),
      default: 'disable',
      values: { disable: i18n('Disable'), enable: i18n('Enable') },
    }),
  }),
  async () => {},
  async ({ effects, input }) => {
    const { disabled } = await runAccountScript<{ disabled: boolean }>(
      effects,
      'disable-account',
      [
        '--email',
        input.account,
        ...(input.mode === 'enable' ? ['--enable'] : []),
      ],
    )

    return {
      version: '1',
      title: disabled ? i18n('Account Disabled') : i18n('Account Enabled'),
      message: disabled
        ? i18n('The account can no longer sign in. Its data is kept.')
        : i18n('The account can sign in with its current password.'),
      result: null,
    }
  },
)
