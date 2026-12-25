import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const v_1_1_24_0 = VersionInfo.of({
  version: '1.1.24:0',
  releaseNotes: {
    en_US:
      'Westara v1.1.24. Logbook: depot sell form adds a net proceeds field and keeps 6 price decimals; Copy on a depot event opens a prefilled create form instead of saving a duplicate. Imports: depot CSV import routes trades only to the depot with the matching full number; depot import preview names skipped duplicate rows and shows the final state; Deutsche Bank and Postbank CSV profiles with Soll/Haben split; English bank CSV manual balance placeholder uses the decimal comma. Manual accounts can store a full IBAN for CAMT matching; statement gap stays visible in edge cases. Self-host feedback by mail and BTC/LN tips. Mixed Bitcoin allocation is labelled "Bitcoin".',
    de_DE:
      'Westara v1.1.24. Logbuch: Das Verkaufsformular für Depots erhält ein Feld für den Nettoerlös und behält 6 Nachkommastellen beim Preis; „Kopieren“ bei einem Depot-Ereignis öffnet ein vorausgefülltes Formular statt ein Duplikat zu speichern. Importe: Der Depot-CSV-Import ordnet Trades nur dem Depot mit der passenden vollständigen Nummer zu; die Depot-Importvorschau nennt übersprungene Duplikate und zeigt den Endzustand; CSV-Profile für Deutsche Bank und Postbank mit Soll/Haben-Aufteilung; der englische Platzhalter für den manuellen Saldo beim Bank-CSV-Import verwendet das Dezimalkomma. Manuelle Konten können eine vollständige IBAN für den CAMT-Abgleich speichern; die Auszugslücke bleibt auch in Randfällen sichtbar. Self-Host-Feedback per E-Mail und BTC/LN-Trinkgeld. Eine gemischte Bitcoin-Allokation wird als „Bitcoin“ bezeichnet.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
