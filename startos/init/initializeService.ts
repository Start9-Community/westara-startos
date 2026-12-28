import { randomBytes } from 'node:crypto'
import { utils } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { requireSecrets, storeJson } from '../fileModels/store.json'

export const initializeService = sdk.setupOnInit(async (effects, kind) => {
  if (kind === 'install') {
    const postgresOwnerPassword = utils.getDefaultString({
      charset: 'a-z,A-Z,0-9',
      len: 32,
    })
    const captainAppPassword = utils.getDefaultString({
      charset: 'a-z,A-Z,0-9',
      len: 32,
    })
    const nextauthSecret = randomBytes(32).toString('base64')
    const cronSecret = randomBytes(32).toString('hex')
    const integrationSecretsKey = randomBytes(32).toString('base64')
    const bookSecretsKey = randomBytes(32).toString('base64')

    await storeJson.merge(effects, {
      postgresOwnerPassword,
      captainAppPassword,
      nextauthSecret,
      cronSecret,
      integrationSecretsKey,
      bookSecretsKey,
    })
  } else {
    requireSecrets(await storeJson.read().once())
  }
})
