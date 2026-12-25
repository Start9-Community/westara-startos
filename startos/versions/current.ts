import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.1.24:0',
  releaseNotes: {
    en_US:
      'Westara v1.1.24. Logbook: the depot sell form gets a net proceeds field and keeps 6 price decimals (#604); Copy on a depot event now opens a prefilled create form instead of saving a duplicate (#602). Imports: depot CSV import routes trades only to the depot with the matching full number (#603); depot import preview names skipped duplicate rows and shows the final state after import (#589); Deutsche Bank and Postbank CSV profiles with Soll/Haben split (#593); the English bank CSV manual balance placeholder uses the decimal comma (#599). Manual accounts can store a typed full IBAN for the CAMT match, with Remove IBAN (#587); the statement gap stays visible when the save time is unknown and after undoing a cash balance (#592). Self-host: feedback by mail (mailto, copy, QR) and BTC/LN tips (#595). Mixed BTC+XBT allocation is labelled "Bitcoin" (#600). Includes the 1.1.3 changes (CAMT closing balance default, speed passes). No database migrations. StartOS actions and settings are unchanged.',
    de_DE:
      'Westara v1.1.24. Logbuch: Das Verkaufsformular für Depots erhält ein Feld für den Nettoerlös und behält 6 Nachkommastellen beim Preis (#604); „Kopieren“ bei einem Depot-Ereignis öffnet jetzt ein vorausgefülltes Formular, statt ein Duplikat zu speichern (#602). Importe: Der Depot-CSV-Import ordnet Trades nur dem Depot mit der passenden vollständigen Nummer zu (#603); die Depot-Importvorschau nennt übersprungene Duplikate und zeigt den Endzustand nach dem Import (#589); CSV-Profile für Deutsche Bank und Postbank mit Soll/Haben-Aufteilung (#593); der englische Platzhalter für den manuellen Saldo beim Bank-CSV-Import verwendet das Dezimalkomma (#599). Manuelle Konten können eine eingegebene vollständige IBAN für den CAMT-Abgleich speichern, mit „IBAN entfernen“ (#587); die Auszugslücke bleibt sichtbar, wenn die Speicherzeit unbekannt ist und nach dem Rückgängigmachen eines Kontostands (#592). Self-Host: Feedback per E-Mail (mailto, Kopieren, QR) und BTC/LN-Trinkgeld (#595). Eine gemischte BTC+XBT-Allokation wird als „Bitcoin“ bezeichnet (#600). Enthält die Änderungen aus 1.1.3 (Standard für CAMT-Schlusssaldo, Leistungsverbesserungen). Keine Datenbankmigrationen. StartOS-Aktionen und -Einstellungen sind unverändert.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
