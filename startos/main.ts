import { requireSecrets, storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { primaryUrl } from './primaryUrl'
import { sdk } from './sdk'
import {
  captainAppUser,
  postgresDb,
  postgresInitdbArgs,
  postgresOwnerUser,
  postgresPort,
  uiPort,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Westara!'))

  const store = await storeJson.read().const(effects)
  const secrets = requireSecrets(store)

  const resolvedUrl =
    (await primaryUrl.bestUsable(effects).const()) ??
    `http://127.0.0.1:${uiPort}`

  const postgresSub = sdk.SubContainer.of(
    effects,
    { imageId: 'postgres' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.db,
      subpath: null,
      mountpoint: '/var/lib/postgresql',
      readonly: false,
    }),
    'postgres-sub',
  )

  const prepareDbSub = sdk.SubContainer.of(
    effects,
    { imageId: 'main' },
    sdk.Mounts.of(),
    'prepare-db-sub',
  )

  const appSub = sdk.SubContainer.of(
    effects,
    { imageId: 'main' },
    sdk.Mounts.of(),
    'westara-sub',
  )

  const cronSub = sdk.SubContainer.of(
    effects,
    { imageId: 'main' },
    sdk.Mounts.of(),
    'cron-sub',
  )

  const databaseUrl = `postgresql://${captainAppUser}:${secrets.captainAppPassword}@127.0.0.1:${postgresPort}/${postgresDb}`
  const databaseUrlUnpooled = `postgresql://${postgresOwnerUser}:${secrets.postgresOwnerPassword}@127.0.0.1:${postgresPort}/${postgresDb}`

  const appEnv: Record<string, string> = {
    DATABASE_URL: databaseUrl,
    DATABASE_URL_UNPOOLED: databaseUrlUnpooled,
    NEXTAUTH_URL: resolvedUrl,
    AUTH_URL: resolvedUrl,
    NEXTAUTH_SECRET: secrets.nextauthSecret,
    AUTH_SECRET: secrets.nextauthSecret,
    CRON_SECRET: secrets.cronSecret,
    INTEGRATION_SECRETS_KEY: secrets.integrationSecretsKey,
    BOOK_SECRETS_KEY: secrets.bookSecretsKey,
    REGISTRATION_ENABLED:
      store?.registrationEnabled === true ? 'true' : 'false',
    INTERNAL_CRON_ENABLED: 'true',
  }

  if (store?.sovereignSetupToken?.trim()) {
    appEnv.SOVEREIGN_SETUP_TOKEN = store.sovereignSetupToken.trim()
  }
  if (store?.resendApiKey?.trim()) {
    appEnv.RESEND_API_KEY = store.resendApiKey.trim()
  }
  if (store?.emailFrom?.trim()) {
    appEnv.EMAIL_FROM = store.emailFrom.trim()
  }
  if (store?.emailReplyTo?.trim()) {
    appEnv.EMAIL_REPLY_TO = store.emailReplyTo.trim()
  }

  return sdk.Daemons.of(effects)
    .addDaemon('postgres', {
      subcontainer: postgresSub,
      exec: {
        command: sdk.useEntrypoint(['-c', 'listen_addresses=127.0.0.1']),
        env: {
          POSTGRES_USER: postgresOwnerUser,
          POSTGRES_PASSWORD: secrets.postgresOwnerPassword,
          POSTGRES_DB: postgresDb,
          POSTGRES_INITDB_ARGS: postgresInitdbArgs.join(' '),
        },
      },
      ready: {
        display: i18n('Database'),
        fn: async (signal) => {
          const { exitCode } = await postgresSub.exec(
            [
              'pg_isready',
              '-h',
              '127.0.0.1',
              '-U',
              postgresOwnerUser,
              '-d',
              postgresDb,
            ],
            { abort: signal },
          )

          if (exitCode !== 0) {
            return {
              result: 'starting',
              message: i18n('Waiting for PostgreSQL to be ready'),
            }
          }
          return {
            result: 'success',
            message: i18n('PostgreSQL is ready'),
          }
        },
      },
      requires: [],
    })
    .addOneshot('prepare-db', {
      subcontainer: prepareDbSub,
      exec: {
        command: ['node', 'scripts/prepare-self-host-db.mjs'],
        env: {
          DATABASE_URL: databaseUrl,
          DATABASE_URL_UNPOOLED: databaseUrlUnpooled,
        },
      },
      requires: ['postgres'],
    })
    .addDaemon('westara', {
      subcontainer: appSub,
      exec: {
        command: ['node', 'apps/westara/server.js'],
        env: appEnv,
      },
      ready: {
        display: i18n('Web Interface'),
        gracePeriod: 120_000,
        fn: (signal) =>
          sdk.healthCheck.checkWebUrl(
            effects,
            `http://127.0.0.1:${uiPort}/api/health/ready`,
            {
              timeout: 5000,
              accept: (res) => res.status === 200,
              signal,
              successMessage: i18n('Westara is ready'),
              errorMessage: i18n('Westara is not ready'),
            },
          ),
      },
      requires: ['postgres', 'prepare-db'],
    })
    .addDaemon('cron', {
      subcontainer: cronSub,
      exec: {
        command: ['node', 'scripts/run-internal-cron.mjs'],
        env: {
          CRON_SECRET: secrets.cronSecret,
          INTERNAL_CRON_ENABLED: 'true',
          TZ: 'Europe/Berlin',
        },
      },
      ready: {
        display: i18n('Scheduler'),
        fn: async () => ({
          result: 'success',
          message: i18n('Scheduler is running'),
        }),
      },
      requires: ['westara'],
    })
})
