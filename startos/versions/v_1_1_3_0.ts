import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const v_1_1_3_0 = VersionInfo.of({
  version: '1.1.3:0',
  releaseNotes: {
    en_US:
      'Built from upstream v1.1.3 (0ef8528c). Bank import: when a CAMT file\'s closing balance (CLBD) belongs to the selected account by a unique full-IBAN match and is not older than the stored balance, the option to set the account balance from it is now on by default; the old balance, the closing balance and the difference are shown before saving (#584). The English bank-balance placeholder now uses the decimal comma "0,00" like the other locales (#574). Performance passes for the app shell, pages, sign-in and background jobs (#576, #578-#581). The app now reports its product version (1.1.3) in About and health (#583, #585). StartOS actions and settings are unchanged from 1.1.1:0.',
    de_DE:
      'Gebaut aus Upstream v1.1.3 (0ef8528c). Bankimport: Wenn der Schlusssaldo (CLBD) einer CAMT-Datei über eine eindeutige Übereinstimmung der vollständigen IBAN zum gewählten Konto gehört und nicht älter ist als der gespeicherte Saldo, ist die Option, den Kontosaldo daraus zu übernehmen, jetzt standardmäßig aktiv; alter Saldo, Schlusssaldo und Differenz werden vor dem Speichern angezeigt (#584). Der englische Platzhalter für den Kontostand verwendet jetzt wie die anderen Sprachen das Dezimalkomma „0,00“ (#574). Leistungsverbesserungen für App-Rahmen, Seiten, Anmeldung und Hintergrundjobs (#576, #578–#581). Die App meldet jetzt ihre Produktversion (1.1.3) in „Über“ und im Health-Endpunkt (#583, #585). StartOS-Aktionen und -Einstellungen sind unverändert gegenüber 1.1.1:0.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
