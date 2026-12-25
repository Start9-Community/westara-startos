import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { storeJson } from '../fileModels/store.json'

const { InputSpec, Value } = sdk

export const inputSpec = InputSpec.of({
  registrationEnabled: Value.toggle({
    name: i18n('Allow Public Sign-ups'),
    description: i18n(
      'When off (recommended), only the first account can be created at /setup and additional household members join via invite link.',
    ),
    default: false,
  }),
  sovereignSetupToken: Value.text({
    name: i18n('Setup Token (optional)'),
    description: i18n(
      'Optional one-time code required on /setup until the first account exists. Leave empty on a private LAN.',
    ),
    required: false,
    default: null,
    masked: true,
  }),
})

export const configureRegistration = sdk.Action.withInput(
  'configure-registration',
  async ({ effects }) => ({
    name: i18n('Registration & Setup'),
    description: i18n(
      'Control public sign-ups and optionally require a one-time token on /setup before the first admin account is created. Westara restarts to apply changes.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async ({ effects }) => {
    const store = await storeJson.read().once()
    return {
      registrationEnabled: store?.registrationEnabled === true,
      sovereignSetupToken: store?.sovereignSetupToken ?? null,
    }
  },
  async ({ effects, input }) => {
    const token = input.sovereignSetupToken?.trim() || undefined
    await storeJson.merge(effects, {
      registrationEnabled: input.registrationEnabled,
      sovereignSetupToken: token,
    })

    return {
      version: '1',
      title: i18n('Registration settings saved'),
      message: i18n(
        'Westara will restart to apply the updated registration and setup settings.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Public Sign-ups'),
            description: null,
            value: input.registrationEnabled
              ? i18n('Enabled')
              : i18n('Disabled (invite-only)'),
            copyable: false,
            qr: false,
            masked: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Setup Token'),
            description: null,
            value: token ? i18n('Configured') : i18n('Not set'),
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
