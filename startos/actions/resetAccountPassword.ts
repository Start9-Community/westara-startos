import { i18n } from '../i18n'
import { sdk } from '../sdk'
import {
  accountCredentials,
  runAccountScript,
  saveGeneratedPasswordMessage,
  selectAccount,
} from '../utils'

const { InputSpec, Value } = sdk

export const resetAccountPassword = sdk.Action.withInput(
  'reset-account-password',
  async () => ({
    name: i18n('Reset Account Password'),
    description: i18n(
      'Give an account a new random password, for when it is forgotten',
    ),
    warning: i18n(
      'Replaces the current password and signs the account out everywhere.',
    ),
    allowedStatuses: 'only-running',
    group: i18n('Accounts'),
    visibility: 'enabled',
  }),
  InputSpec.of({
    account: selectAccount(),
    clearTwoFactor: Value.toggle({
      name: i18n('Turn Off Two-Factor Authentication'),
      description: i18n(
        'Also deletes the passkeys of this account, which otherwise keep working after the reset. Needed when the authenticator app and the recovery codes are lost, or when a passkey must be revoked.',
      ),
      default: false,
    }),
  }),
  async () => {},
  async ({ effects, input }) => {
    const { email, password, disabled } = await runAccountScript<{
      email: string
      password: string
      disabled: boolean
    }>(effects, 'reset-captain-password', [
      '--email',
      input.account,
      '--generate',
      ...(input.clearTwoFactor ? ['--clear-2fa'] : []),
    ])

    return {
      version: '1',
      title: i18n('Password Reset'),
      message: disabled
        ? i18n(
            'Save this password now, it is not shown again. The account is still disabled: run Disable or Enable Account to let it sign in.',
          )
        : saveGeneratedPasswordMessage(),
      result: accountCredentials(email, password),
    }
  },
)
