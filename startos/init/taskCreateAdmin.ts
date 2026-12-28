import { createAdminAccount } from '../actions/createAdminAccount'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const taskCreateAdmin = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install') return
  await sdk.action.createOwnTask(effects, createAdminAccount, 'important', {
    reason: i18n('Westara has no accounts until you create one.'),
  })
})
