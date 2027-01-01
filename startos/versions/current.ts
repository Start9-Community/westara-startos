import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.2.38:0',
  releaseNotes: {
    en_US:
      'Update to Westara 1.2.38. This self-hosted install has no built-in AI. On your own server, Sachwerte (home, vehicles and valuables) are hidden. You can sign in with a passkey. New passwords are checked against known data breaches. Bitcoin watch-only wallets can use an explorer on your own network.',
    de_DE:
      'Update auf Westara 1.2.38. Diese selbst gehostete Installation hat keine eingebaute KI. Auf Ihrem eigenen Server sind Sachwerte (Haus, Fahrzeuge und Wertgegenstände) ausgeblendet. Sie können sich mit einem Passkey anmelden. Neue Passwörter werden gegen bekannte Datenlecks geprüft. Beobachtete Bitcoin-Wallets können einen Explorer in Ihrem eigenen Netzwerk nutzen.',
    es_ES:
      'Actualización a Westara 1.2.38. Esta instalación autoalojada no tiene IA integrada. En su propio servidor, los bienes materiales (vivienda, vehículos y objetos de valor) están ocultos. Puede iniciar sesión con una passkey. Las contraseñas nuevas se comprueban contra filtraciones de datos conocidas. Las carteras de Bitcoin de solo lectura pueden usar un explorador de su propia red.',
    pl_PL:
      'Aktualizacja do Westara 1.2.38. Ta instalacja na własnym serwerze nie ma wbudowanej AI. Na własnym serwerze aktywa rzeczowe (dom, pojazdy i kosztowności) są ukryte. Możesz logować się kluczem dostępu (passkey). Nowe hasła są sprawdzane pod kątem znanych wycieków danych. Obserwowane portfele Bitcoin mogą korzystać z eksploratora w Twojej własnej sieci.',
    fr_FR:
      "Mise à jour vers Westara 1.2.38. Cette installation auto-hébergée n'a pas d'IA intégrée. Sur votre propre serveur, les biens matériels (logement, véhicules et objets de valeur) sont masqués. Vous pouvez vous connecter avec une clé d'accès (passkey). Les nouveaux mots de passe sont vérifiés par rapport aux fuites de données connues. Les portefeuilles Bitcoin en lecture seule peuvent utiliser un explorateur de votre propre réseau.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
