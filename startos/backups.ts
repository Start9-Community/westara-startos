import { sdk } from './sdk'
import { postgresDb, postgresInitdbArgs, postgresOwnerUser } from './utils'
import { requireSecrets, storeJson } from './fileModels/store.json'

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.withPgDump({
    imageId: 'postgres',
    dbVolume: 'db',
    mountpoint: '/var/lib/postgresql',
    pgdataPath: '/data',
    database: postgresDb,
    user: postgresOwnerUser,
    initdbArgs: postgresInitdbArgs,
    password: async () => {
      const store = await storeJson.read().once()
      return requireSecrets(store).postgresOwnerPassword
    },
  }).addVolume('main'),
)
