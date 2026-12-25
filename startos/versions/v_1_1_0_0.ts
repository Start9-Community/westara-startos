import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const v_1_1_0_0 = VersionInfo.of({
  version: '1.1.0:0',
  releaseNotes: {
    en_US:
      'Added StartOS service-page self-host settings and actions: Registration & Setup (public sign-ups toggle and optional /setup token), Email Delivery via Resend, List Accounts, Reset Account Password (one-time generated password, optional 2FA clear), and Check Health. Upstream includes sovereign /ops hard-disable (#564) and self-host auth, invites, and recovery CLI polish (#556).',
    de_DE:
      'Self-Host-Einstellungen und Aktionen auf der StartOS-Dienstseite hinzugefügt: Registrierung & Einrichtung (öffentliche Registrierung an/aus und optionales /setup-Token), E-Mail-Versand über Resend, Konten auflisten, Kontopasswort zurücksetzen (einmalig erzeugtes Passwort, optionales 2FA-Zurücksetzen) sowie Gesundheitsprüfung. Upstream enthält die harte /ops-Sperre im Self-Host-Modus (#564) sowie Verbesserungen für Authentifizierung, Einladungen und Wiederherstellungs-CLI (#556).',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
