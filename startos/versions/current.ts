import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.2.39:0',
  releaseNotes: {
    en_US:
      'Update to Westara 1.2.39. From this version, your own server has no built-in AI, not even with your own AI key. An XAI_API_KEY set earlier, or a saved own key, is no longer used. On your own server, Sachwerte (home, vehicles and valuables) are hidden. You can sign in with a passkey. New passwords are checked against known data breaches. Bitcoin watch-only wallets can use an explorer on your own network.',
    de_DE:
      'Update auf Westara 1.2.39. Auf Ihrem eigenen Server gibt es ab dieser Version keine eingebaute KI mehr, auch nicht mit eigenem KI-Schlüssel. Ein bisher gesetzter XAI_API_KEY oder ein gespeicherter eigener Schlüssel wird nicht mehr verwendet. Auf Ihrem eigenen Server sind Sachwerte (Haus, Fahrzeuge und Wertgegenstände) ausgeblendet. Sie können sich mit einem Passkey anmelden. Neue Passwörter werden gegen bekannte Datenlecks geprüft. Beobachtete Bitcoin-Wallets können einen Explorer in Ihrem eigenen Netzwerk nutzen.',
    es_ES:
      'Actualización a Westara 1.2.39. A partir de esta versión, su propio servidor no tiene IA integrada, ni siquiera con su propia clave de IA. Una XAI_API_KEY configurada antes, o una clave propia guardada, ya no se utiliza. En su propio servidor, los bienes materiales (vivienda, vehículos y objetos de valor) están ocultos. Puede iniciar sesión con una passkey. Las contraseñas nuevas se comprueban contra filtraciones de datos conocidas. Las carteras de Bitcoin de solo lectura pueden usar un explorador de su propia red.',
    pl_PL:
      'Aktualizacja do Westara 1.2.39. Od tej wersji Twój własny serwer nie ma wbudowanej AI, nawet z własnym kluczem AI. Ustawiony wcześniej XAI_API_KEY ani zapisany własny klucz nie są już używane. Na własnym serwerze aktywa rzeczowe (dom, pojazdy i kosztowności) są ukryte. Możesz logować się kluczem dostępu (passkey). Nowe hasła są sprawdzane pod kątem znanych wycieków danych. Obserwowane portfele Bitcoin mogą korzystać z eksploratora w Twojej własnej sieci.',
    fr_FR:
      "Mise à jour vers Westara 1.2.39. À partir de cette version, votre propre serveur n'a plus d'IA intégrée, même avec votre propre clé d'IA. Une XAI_API_KEY définie auparavant, ou une clé personnelle enregistrée, n'est plus utilisée. Sur votre propre serveur, les biens matériels (logement, véhicules et objets de valeur) sont masqués. Vous pouvez vous connecter avec une clé d'accès (passkey). Les nouveaux mots de passe sont vérifiés par rapport aux fuites de données connues. Les portefeuilles Bitcoin en lecture seule peuvent utiliser un explorateur de votre propre réseau.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
