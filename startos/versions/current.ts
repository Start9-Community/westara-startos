import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.2.39:0',
  releaseNotes: {
    en_US: `Updated Westara to 1.2.39.

**No longer available on your own server**

- **Home & valuables** is hidden, and homes, vehicles and valuables no longer count in your net worth. Existing entries stay saved and can still be exported.
- Westara has no built-in AI, not even with your own AI key. A key you saved in Westara is no longer used.

You cannot go back to the earlier version after updating, except by restoring a backup made before it.

**New**

- Sign in with a passkey. Passkeys work only at your Primary URL, which must be an https:// address with a name, not an IP address.
- A watch-only Bitcoin wallet can use an explorer on this server or your network, and then asks no other.
- New passwords are checked against known data breaches.

**Security**

- Published vulnerabilities in Next.js, which Westara is built on, are fixed.

[Full release notes](https://github.com/westara/westara/releases/tag/v1.2.39)`,
    de_DE: `Westara wurde auf 1.2.39 aktualisiert.

**Auf Ihrem eigenen Server nicht mehr verfügbar**

- **Sachwerte** sind ausgeblendet: Haus, Fahrzeuge und Wertgegenstände zählen nicht mehr zu Ihrem Nettovermögen. Vorhandene Einträge bleiben gespeichert und lassen sich weiterhin exportieren.
- Westara hat keine eingebaute KI, auch nicht mit eigenem KI-Schlüssel. Ein in Westara gespeicherter Schlüssel wird nicht mehr verwendet.

Nach dem Update können Sie nicht zur früheren Version zurückkehren, außer Sie stellen eine vorher erstellte Sicherung wieder her.

**Neu**

- Anmeldung mit einem Passkey. Passkeys funktionieren nur unter Ihrer primären URL. Sie muss eine https://-Adresse mit einem Namen sein, keine IP-Adresse.
- Eine beobachtete Bitcoin-Wallet kann einen Explorer auf diesem Server oder in Ihrem Netzwerk nutzen und fragt dann keinen anderen.
- Neue Passwörter werden gegen bekannte Datenlecks geprüft.

**Sicherheit**

- Veröffentlichte Sicherheitslücken in Next.js, auf dem Westara aufbaut, sind behoben.

[Vollständige Versionshinweise](https://github.com/westara/westara/releases/tag/v1.2.39)`,
    es_ES: `Westara se ha actualizado a la versión 1.2.39.

**Ya no está disponible en su propio servidor**

- **Casa y bienes** queda oculto, y la vivienda, los vehículos y los objetos de valor ya no cuentan en su patrimonio neto. Las entradas existentes siguen guardadas y aún se pueden exportar.
- Westara no tiene IA integrada, ni siquiera con su propia clave de IA. Una clave guardada en Westara ya no se utiliza.

Después de actualizar no es posible volver a la versión anterior, salvo restaurando una copia de seguridad hecha antes.

**Novedades**

- Inicio de sesión con una passkey. Las passkeys solo funcionan en su URL principal, que debe ser una dirección https:// con un nombre, no una dirección IP.
- Una cartera de Bitcoin de solo lectura puede usar un explorador de este servidor o de su red, y entonces no consulta ningún otro.
- Las contraseñas nuevas se comprueban contra filtraciones de datos conocidas.

**Seguridad**

- Se corrigen vulnerabilidades publicadas de Next.js, sobre el que está construida Westara.

[Notas de la versión completas](https://github.com/westara/westara/releases/tag/v1.2.39)`,
    pl_PL: `Zaktualizowano Westarę do wersji 1.2.39.

**Niedostępne już na Twoim własnym serwerze**

- Sekcja **Dom i kosztowności** jest ukryta, a dom, pojazdy i kosztowności nie są już wliczane do Twojego majątku netto. Istniejące wpisy pozostają zapisane i nadal można je wyeksportować.
- Westara nie ma wbudowanej AI, nawet z własnym kluczem AI. Klucz zapisany w Westarze nie jest już używany.

Po aktualizacji nie można wrócić do wcześniejszej wersji, chyba że przywrócisz kopię zapasową utworzoną przed nią.

**Nowości**

- Logowanie kluczem dostępu (passkey). Klucze dostępu działają tylko pod głównym adresem URL. Musi to być adres https:// z nazwą, a nie adres IP.
- Obserwowany portfel Bitcoin może korzystać z eksploratora na tym serwerze lub w Twojej sieci i wtedy nie pyta żadnego innego.
- Nowe hasła są sprawdzane pod kątem znanych wycieków danych.

**Bezpieczeństwo**

- Naprawiono opublikowane luki w Next.js, na którym oparta jest Westara.

[Pełne informacje o wydaniu](https://github.com/westara/westara/releases/tag/v1.2.39)`,
    fr_FR: `Westara passe à la version 1.2.39.

**N'est plus disponible sur votre propre serveur**

- **Maison et biens** est masqué, et la maison, les véhicules et les objets de valeur ne comptent plus dans votre patrimoine net. Les saisies existantes restent enregistrées et peuvent toujours être exportées.
- Westara n'a pas d'IA intégrée, même avec votre propre clé d'IA. Une clé enregistrée dans Westara n'est plus utilisée.

Après la mise à jour, vous ne pouvez pas revenir à la version précédente, sauf en restaurant une sauvegarde faite avant.

**Nouveautés**

- Connexion avec une clé d'accès (passkey). Les clés d'accès ne fonctionnent qu'à votre URL principale, qui doit être une adresse https:// avec un nom, pas une adresse IP.
- Un portefeuille Bitcoin en lecture seule peut utiliser un explorateur sur ce serveur ou sur votre réseau, et n'en interroge alors aucun autre.
- Les nouveaux mots de passe sont vérifiés par rapport aux fuites de données connues.

**Sécurité**

- Des vulnérabilités publiées de Next.js, sur lequel Westara est construit, sont corrigées.

[Notes de version complètes](https://github.com/westara/westara/releases/tag/v1.2.39)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
