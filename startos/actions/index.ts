import { sdk } from '../sdk'
import { primaryUrl } from '../primaryUrl'
import { createAdminAccount } from './createAdminAccount'
import { addHouseholdMember } from './addHouseholdMember'
import { listAccounts } from './listAccounts'
import { resetAccountPassword } from './resetAccountPassword'
import { disableAccount } from './disableAccount'
import { checkHealth } from './checkHealth'

export const actions = sdk.Actions.of()
  .addAction(primaryUrl.action)
  .addAction(createAdminAccount)
  .addAction(addHouseholdMember)
  .addAction(listAccounts)
  .addAction(resetAccountPassword)
  .addAction(disableAccount)
  .addAction(checkHealth)
