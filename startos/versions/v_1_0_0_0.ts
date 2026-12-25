import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const v_1_0_0_0 = VersionInfo.of({
  version: '1.0.0:0',
  releaseNotes: {
    en_US:
      'First StartOS release of Westara (x86_64). Local PostgreSQL 16, encrypted household fields, background scheduler for prices and alerts, and StartOS backups that include the database and the encryption keys.',
    de_DE:
      'Erste StartOS-Version von Westara (x86_64). Lokales PostgreSQL 16, verschlüsselte Haushaltsfelder, Hintergrund-Zeitplaner für Kurse und Alarme sowie StartOS-Backups mit Datenbank und Schlüsseln.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
