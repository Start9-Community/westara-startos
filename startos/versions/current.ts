import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'

const DROPPED_STORE_KEYS = [
  'registrationEnabled',
  'sovereignSetupToken',
  'resendApiKey',
  'emailFrom',
  'emailReplyTo',
] as const

export const current = VersionInfo.of({
  version: '1.1.27:0',
  releaseNotes: {
    en_US:
      'Westara v1.1.27. Self-hosted installs are now admin-created only: public sign-up (/sign-up, /setup) and email invites are removed, sign-in uses email and password only, and outbound Resend email is disabled. StartOS Actions: removed Registration & Setup and Email Delivery (Resend); added Add Household Member and Disable / Re-enable Account. Upgrading from earlier versions automatically removes legacy registration and Resend keys from store.json while keeping all secrets and household data intact.',
    de_DE:
      'Westara v1.1.27. Selbst gehostete Installationen nutzen jetzt ausschließlich vom Admin erstellte Konten: öffentliche Registrierung (/sign-up, /setup) und E-Mail-Einladungen sind entfernt, die Anmeldung erfolgt per E-Mail und Passwort, und der ausgehende Resend-E-Mail-Versand ist deaktiviert. StartOS-Aktionen: „Registrierung & Einrichtung“ sowie „E-Mail-Versand (Resend)“ wurden entfernt; „Haushaltsmitglied hinzufügen“ und „Konto deaktivieren / aktivieren“ wurden hinzugefügt. Beim Update von früheren Versionen werden alte Registrierungs- und Resend-Schlüssel automatisch aus store.json entfernt, während alle Geheimnisse und Haushaltsdaten erhalten bleiben.',
  },
  migrations: {
    up: async ({ effects }) => {
      const existing = await storeJson.read().once()
      if (!existing) return
      const cleaned: Record<string, unknown> = { ...existing }
      let changed = false
      for (const key of DROPPED_STORE_KEYS) {
        if (key in cleaned) {
          delete cleaned[key]
          changed = true
        }
      }
      if (changed) {
        await storeJson.write(effects, cleaned)
      }
    },
    down: IMPOSSIBLE,
  },
})
