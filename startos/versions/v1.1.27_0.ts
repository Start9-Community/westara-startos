import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'

export const v_1_1_27_0 = VersionInfo.of({
  version: '1.1.27:0',
  releaseNotes: { en_US: 'Accounts are created only from StartOS.' },
  migrations: {
    up: async ({ effects }) => {
      const store = await storeJson.read().once()
      if (!store) return
      const {
        registrationEnabled,
        sovereignSetupToken,
        resendApiKey,
        emailFrom,
        emailReplyTo,
        ...kept
      } = store
      await storeJson.write(effects, kept)
    },
    down: IMPOSSIBLE,
  },
})
