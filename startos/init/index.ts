import { sdk } from '../sdk'
import { dependencies } from '../dependencies'
import { setInterfaces } from '../interfaces'
import { versionGraph } from '../versions'
import { actions } from '../actions'
import { restoreInit } from '../backups'
import { primaryUrlTask } from '../primaryUrl'
import { initializeService } from './initializeService'
import { taskCreateAdmin } from './taskCreateAdmin'

export const init = sdk.setupInit(
  restoreInit,
  versionGraph,
  setInterfaces,
  actions,
  primaryUrlTask,
  dependencies,
  initializeService,
  taskCreateAdmin,
)

export const uninit = sdk.setupUninit(versionGraph)
