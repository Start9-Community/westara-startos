import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const v_1_1_3_0 = VersionInfo.of({
  version: '1.1.3:0',
  releaseNotes: {
    en_US:
      'Built from upstream v1.1.3 (0ef8528c). Bank import: when a CAMT file\'s closing balance (CLBD) belongs to the selected account by a unique full-IBAN match and is not older than the stored balance, the option to set the account balance from it is now on by default; the old balance, the closing balance and the difference are shown before saving. The English bank-balance placeholder now uses the decimal comma "0,00" like the other locales. Performance passes for the app shell, pages, sign-in and background jobs. The app now reports its product version (1.1.3) in About and health. StartOS actions and settings are unchanged from 1.1.1:0.',
    de_DE:
      'Gebaut aus Upstream v1.1.3 (0ef8528c). Bankimport: Wenn der Schlusssaldo (CLBD) einer CAMT-Datei über eine eindeutige Übereinstimmung der vollständigen IBAN zum gewählten Konto gehört und nicht älter ist als der gespeicherte Saldo, ist die Option, den Kontosaldo daraus zu übernehmen, jetzt standardmäßig aktiv; alter Saldo, Schlusssaldo und Differenz werden vor dem Speichern angezeigt. Der englische Platzhalter für den Kontostand verwendet jetzt wie die anderen Sprachen das Dezimalkomma „0,00“. Leistungsverbesserungen für App-Rahmen, Seiten, Anmeldung und Hintergrundjobs. Die App meldet jetzt ihre Produktversion (1.1.3) in „Über“ und im Health-Endpunkt. StartOS-Aktionen und -Einstellungen sind unverändert gegenüber 1.1.1:0.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
