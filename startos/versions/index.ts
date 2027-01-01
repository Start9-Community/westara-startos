import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v_1_1_27_0 } from './v1.1.27_0'
import { v_1_1_27_1 } from './v1.1.27_1'

export const versionGraph = VersionGraph.of({
  current,
  other: [v_1_1_27_0, v_1_1_27_1],
})
