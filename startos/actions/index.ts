import { sdk } from '../sdk'
import { primaryUrl } from '../primaryUrl'
import { configureRegistration } from './configureRegistration'
import { configureEmail } from './configureEmail'
import { listAccounts } from './listAccounts'
import { createAdminAccount } from './createAdminAccount'
import { resetAccountPassword } from './resetAccountPassword'
import { checkHealth } from './checkHealth'

export const actions = sdk.Actions.of()
  .addAction(primaryUrl.action)
  .addAction(configureRegistration)
  .addAction(configureEmail)
  .addAction(createAdminAccount)
  .addAction(listAccounts)
  .addAction(resetAccountPassword)
  .addAction(checkHealth)
