import { requireSecrets, storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { primaryUrl } from './primaryUrl'
import { sdk } from './sdk'
import {
  captainAppUser,
  databaseUrl,
  postgresDb,
  postgresInitdbArgs,
  postgresOwnerUser,
  rootCaPath,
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
  await appSub.writeFile(rootCaPath, await sdk.getRootCa(effects))

  const cronSub = sdk.SubContainer.of(
    effects,
    { imageId: 'main' },
    sdk.Mounts.of(),
    'cron-sub',
  )

  const databaseEnv = {
    DATABASE_URL: databaseUrl(captainAppUser, secrets.captainAppPassword),
    DATABASE_URL_UNPOOLED: databaseUrl(
      postgresOwnerUser,
      secrets.postgresOwnerPassword,
    ),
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
              message: i18n('The database is starting'),
            }
          }
          return {
            result: 'success',
            message: i18n('The database is ready'),
          }
        },
      },
      requires: [],
    })
    .addOneshot('prepare-db', {
      subcontainer: prepareDbSub,
      exec: {
        command: ['node', 'scripts/prepare-self-host-db.mjs'],
        env: databaseEnv,
      },
      requires: ['postgres'],
    })
    .addDaemon('westara', {
      subcontainer: appSub,
      exec: {
        command: ['node', 'apps/westara/server.js'],
        env: {
          ...databaseEnv,
          HOSTNAME: '::',
          NEXTAUTH_URL: resolvedUrl,
          AUTH_URL: resolvedUrl,
          NEXTAUTH_SECRET: secrets.nextauthSecret,
          AUTH_SECRET: secrets.nextauthSecret,
          CRON_SECRET: secrets.cronSecret,
          INTEGRATION_SECRETS_KEY: secrets.integrationSecretsKey,
          BOOK_SECRETS_KEY: secrets.bookSecretsKey,
          INTERNAL_CRON_ENABLED: 'true',
          NODE_EXTRA_CA_CERTS: rootCaPath,
        },
      },
      ready: {
        display: i18n('Web Interface'),
        gracePeriod: 60_000,
        trigger: sdk.trigger.statusTrigger(30_000, {
          starting: 5_000,
          failure: 5_000,
        }),
        fn: (signal) =>
          sdk.healthCheck.checkWebUrl(
            effects,
            `http://127.0.0.1:${uiPort}/api/health/ready`,
            {
              timeout: 5_000,
              accept: (r) => r.ok,
              signal,
              successMessage: i18n('Westara is ready'),
              errorMessage: i18n('Westara is not ready'),
            },
          ),
      },
      requires: ['prepare-db'],
    })
    .addDaemon('cron', {
      subcontainer: cronSub,
      exec: {
        command: ['node', 'scripts/run-internal-cron.mjs'],
        env: {
          INTERNAL_CRON_ENABLED: 'true',
          CRON_SECRET: secrets.cronSecret,
        },
      },
      ready: {
        display: i18n('Background Updates'),
        fn: async () => ({
          result: 'success',
          message: i18n('The scheduler is running'),
        }),
      },
      requires: ['westara'],
    })
})
