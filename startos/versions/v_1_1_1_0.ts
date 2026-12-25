import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const v_1_1_1_0 = VersionInfo.of({
  version: '1.1.1:0',
  releaseNotes: {
    en_US:
      'Added the Create Admin Account action: create the first (or an additional) admin with its household directly from StartOS, choosing email, optional display name, base currency (EUR/USD/CHF/GBP), optional timezone, and either your own password or a generated one shown once. Reset Account Password now also accepts your own password (with confirmation); leave it empty to generate one as before. List Accounts is fixed (upstream #571, sorted by email).',
    de_DE:
      'Neue Aktion „Admin-Konto erstellen“: Das erste (oder ein weiteres) Admin-Konto samt Haushalt direkt aus StartOS anlegen – mit E-Mail, optionalem Anzeigenamen, Basiswährung (EUR/USD/CHF/GBP), optionaler Zeitzone und entweder eigenem Passwort oder einem erzeugten Passwort, das einmalig angezeigt wird. „Kontopasswort zurücksetzen“ akzeptiert jetzt auch ein eigenes Passwort (mit Bestätigung); leer lassen, um wie bisher eines zu erzeugen. „Konten auflisten“ ist behoben (Upstream #571, Sortierung nach E-Mail).',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
