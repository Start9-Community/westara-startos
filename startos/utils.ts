import { T } from '@start9labs/start-sdk'
import { requireSecrets, storeJson } from './fileModels/store.json'
import { sdk } from './sdk'

export const uiPort = 3003
export const postgresPort = 5432
export const postgresOwnerUser = 'westara_owner'
export const captainAppUser = 'captain_app'
export const postgresDb = 'westara'
export const postgresInitdbArgs = ['--encoding=UTF8', '--locale=C.UTF-8']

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
  const output = String(stdout).trim()
  if (exitCode !== 0) {
    throw new Error(output ? JSON.parse(output).error : String(stderr).trim())
  }
  return JSON.parse(output)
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
