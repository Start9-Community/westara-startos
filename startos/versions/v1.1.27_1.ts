import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const v_1_1_27_1 = VersionInfo.of({
  version: '1.1.27:1',
  releaseNotes: {
    en_US:
      'First release on the Start9 Community Registry. Westara also runs on ARM servers. Account actions let you pick the account from a list and always generate the password, which you can change in Westara. List Accounts shows disabled accounts. The Check Health action is gone: the Web Interface health check covers it.',
    es_ES:
      'Primera versión en el registro comunitario de Start9. Westara también funciona en servidores ARM. Las acciones de cuentas permiten elegir la cuenta de una lista y siempre generan la contraseña, que puede cambiar en Westara. Listar cuentas muestra las cuentas deshabilitadas. La acción Comprobar estado desaparece: la comprobación de la interfaz web la sustituye.',
    de_DE:
      'Erste Version in der Start9 Community Registry. Westara läuft auch auf ARM-Servern. Bei Kontoaktionen wählen Sie das Konto aus einer Liste, und das Passwort wird immer erzeugt; Sie können es in Westara ändern. „Konten auflisten“ zeigt deaktivierte Konten. Die Aktion „Gesundheitsprüfung“ entfällt: Die Prüfung der Weboberfläche deckt sie ab.',
    pl_PL:
      'Pierwsze wydanie w rejestrze społecznościowym Start9. Westara działa także na serwerach ARM. Akcje kont pozwalają wybrać konto z listy i zawsze generują hasło, które można zmienić w Westarze. Lista kont pokazuje wyłączone konta. Akcja sprawdzania stanu została usunięta: zastępuje ją kontrola interfejsu webowego.',
    fr_FR:
      "Première version sur le registre communautaire Start9. Westara fonctionne aussi sur les serveurs ARM. Les actions de compte permettent de choisir le compte dans une liste et génèrent toujours le mot de passe, modifiable dans Westara. Lister les comptes affiche les comptes désactivés. L'action de vérification de l'état disparaît : le contrôle de l'interface web la remplace.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
