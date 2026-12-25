import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { storeJson } from '../fileModels/store.json'

const { InputSpec, Value } = sdk

export const inputSpec = InputSpec.of({
  resendApiKey: Value.text({
    name: i18n('Resend API Key'),
    description: i18n(
      'Your Resend API key (starts with re_). Stored on the service volume and masked in the UI.',
    ),
    required: false,
    default: null,
    masked: true,
    placeholder: 're_...',
  }),
  emailFrom: Value.text({
    name: i18n('Sender Address (EMAIL_FROM)'),
    description: i18n(
      'Verified sender address in your Resend account, e.g. Westara <notifications@mail.example.com>.',
    ),
    required: false,
    default: null,
    placeholder: 'Westara <notifications@mail.example.com>',
  }),
  emailReplyTo: Value.text({
    name: i18n('Reply-To Address (optional)'),
    description: i18n('Optional Reply-To header address for outbound emails.'),
    required: false,
    default: null,
    inputmode: 'email',
    placeholder: 'support@example.com',
  }),
})

export const configureEmail = sdk.Action.withInput(
  'configure-email',
  async ({ effects }) => ({
    name: i18n('Email Delivery (Resend)'),
    description: i18n(
      'Optional outbound email via Resend for household invites and notifications. Leave empty to run without outbound email (invites still work via copyable link). Generic SMTP is not supported by Westara. Westara restarts to apply changes.',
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
      resendApiKey: store?.resendApiKey ?? null,
      emailFrom: store?.emailFrom ?? null,
      emailReplyTo: store?.emailReplyTo ?? null,
    }
  },
  async ({ effects, input }) => {
    const resendApiKey = input.resendApiKey?.trim() || undefined
    const emailFrom = input.emailFrom?.trim() || undefined
    const emailReplyTo = input.emailReplyTo?.trim() || undefined

    await storeJson.merge(effects, {
      resendApiKey,
      emailFrom,
      emailReplyTo,
    })

    const isConfigured = Boolean(resendApiKey && emailFrom)

    return {
      version: '1',
      title: i18n('Email settings saved'),
      message: i18n(
        'Westara will restart to apply the updated Resend email settings.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Outbound Email'),
            description: null,
            value: isConfigured
              ? i18n('Configured (Resend)')
              : i18n('Disabled (copyable invite links only)'),
            copyable: false,
            qr: false,
            masked: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Sender Address (EMAIL_FROM)'),
            description: null,
            value: emailFrom ?? i18n('Not set'),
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
