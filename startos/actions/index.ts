import { primaryUrl } from '../primaryUrl'
import { sdk } from '../sdk'
import { addHouseholdMember } from './addHouseholdMember'
import { createAdminAccount } from './createAdminAccount'
import { disableAccount } from './disableAccount'
import { listAccounts } from './listAccounts'
import { resetAccountPassword } from './resetAccountPassword'

export const actions = sdk.Actions.of()
  .addAction(primaryUrl.action)
  .addAction(createAdminAccount)
  .addAction(addHouseholdMember)
  .addAction(listAccounts)
  .addAction(resetAccountPassword)
  .addAction(disableAccount)
