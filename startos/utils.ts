import { T } from '@start9labs/start-sdk'
import { requireSecrets, storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'

export const uiPort = 3003
export const postgresPort = 5432
export const postgresOwnerUser = 'westara_owner'
export const captainAppUser = 'captain_app'
export const postgresDb = 'westara'
export const postgresInitdbArgs = ['--encoding=UTF8', '--locale=C.UTF-8']
export const rootCaPath = '/app/startos-root-ca.crt'

export const databaseUrl = (user: string, password: string) =>
  `postgresql://${user}:${password}@127.0.0.1:${postgresPort}/${postgresDb}`

/** Run one of the image's account commands and return its JSON result. */
export async function runAccountScript<Result>(
  effects: T.Effects,
  script: string,
  args: string[],
): Promise<Result> {
  const { postgresOwnerPassword } = requireSecrets(
    await storeJson.read().once(),
  )
  const { exitCode, stdout, stderr } = await sdk.SubContainer.withTemp(
    effects,
    { imageId: 'main' },
    null,
    script,
    (sub) =>
      sub.exec(['node', `scripts/${script}.mjs`, ...args, '--json'], {
        env: {
          DATABASE_URL_UNPOOLED: databaseUrl(
            postgresOwnerUser,
            postgresOwnerPassword,
          ),
        },
        timeout: 60_000,
      }),
  )
  let output
  try {
    output = JSON.parse(String(stdout))
  } catch {
    output = null
  }
  if (exitCode === 0 && output && output.ok !== false) return output

  const error = output?.error
  throw new Error(
    (typeof error === 'string' && error) ||
      String(stderr).trim() ||
      i18n('Westara could not complete the account action.'),
  )
}

type Account = {
  email: string
  name: string | null
  two_factor_enabled: boolean
  disabled: boolean
}

export const getAccounts = async (effects: T.Effects) =>
  (
    await runAccountScript<{ users: Account[] }>(
      effects,
      'reset-captain-password',
      ['--list'],
    )
  ).users

export const accountLabel = ({ name, email }: Account) =>
  name ? `${name} (${email})` : email

export const selectAccount = () =>
  sdk.Value.dynamicSelect(async ({ effects }) => ({
    name: i18n('Account'),
    default: null,
    values: Object.fromEntries(
      (await getAccounts(effects)).map((account) => [
        account.email,
        accountLabel(account),
      ]),
    ),
  }))

export const saveGeneratedPasswordMessage = () =>
  i18n(
    'Save this password now, it is not shown again. You can change it in Westara after signing in.',
  )

export function accountCredentials(
  email: string,
  password: string,
): T.ActionResultValue {
  if (!password) {
    throw new Error(
      i18n(
        'Westara did not return a generated password. Use Reset Account Password to set one.',
      ),
    )
  }
  return {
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
  }
}
