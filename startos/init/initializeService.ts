import { utils } from '@start9labs/start-sdk'
import { randomBytes } from 'node:crypto'
import { readdir } from 'node:fs/promises'
import { createAdminAccount } from '../actions/createAdminAccount'
import { requireSecrets, storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const initializeService = sdk.setupOnInit(async (effects, kind) => {
  const store = await storeJson.read().once()
  // Soft uninstall preserves the volumes but clears the data version.
  if (
    kind !== 'install' ||
    store ||
    (await readdir(sdk.volumes.db.path)).length > 0
  ) {
    requireSecrets(store)
    return
  }

  const databasePassword = () =>
    utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 32 })
  await storeJson.merge(effects, {
    postgresOwnerPassword: databasePassword(),
    captainAppPassword: databasePassword(),
    nextauthSecret: randomBytes(32).toString('base64'),
    cronSecret: randomBytes(32).toString('hex'),
    integrationSecretsKey: randomBytes(32).toString('base64'),
    bookSecretsKey: randomBytes(32).toString('base64'),
  })
  await sdk.action.createOwnTask(effects, createAdminAccount, 'important', {
    reason: i18n('Westara has no accounts until you create one.'),
  })
})
