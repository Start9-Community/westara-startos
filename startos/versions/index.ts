import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v_1_0_0_0 } from './v_1_0_0_0'
import { v_1_1_0_0 } from './v_1_1_0_0'
import { v_1_1_1_0 } from './v_1_1_1_0'
import { v_1_1_3_0 } from './v_1_1_3_0'
import { v_1_1_24_0 } from './v_1_1_24_0'

export const versionGraph = VersionGraph.of({
  current,
  other: [v_1_0_0_0, v_1_1_0_0, v_1_1_1_0, v_1_1_3_0, v_1_1_24_0],
})
