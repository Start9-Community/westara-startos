export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting Westara!': 0,
  Database: 1,
  'The database is starting': 2,
  'The database is ready': 3,
  'Westara is ready': 4,
  'Westara is not ready': 5,
  'Background Updates': 6,
  'The scheduler is running': 7,
  // interfaces.ts
  'Web Interface': 8,
  'Sign in to Westara': 9,
  // primaryUrl.ts
  'Set Primary URL': 10,
  'Choose the address Westara uses in the links it creates. Passkeys work only at this address. Westara restarts to apply the change.': 11,
  URL: 12,
  'Choose the address Westara uses in the links it creates.': 13,
  // init/initializeService.ts
  'Westara has no accounts until you create one.': 14,
  // actions/createAdminAccount.ts
  'Create Admin Account': 15,
  'Create an administrator with a new household of their own. To give someone access to an existing household, use Add Household Member.': 16,
  Accounts: 17,
  Email: 18,
  'Used only to sign in. Westara sends no email.': 19,
  'Display Name': 20,
  'Defaults to the part of the email before the @.': 21,
  'Base Currency': 22,
  'You can change this later in Westara.': 23,
  'Time Zone': 24,
  'For example Europe/Berlin or America/New_York. You can change this later in Westara.': 25,
  'Admin Account Created': 26,
  'Save this password now, it is not shown again. You can change it in Westara after signing in.': 27,
  Password: 28,
  // actions/addHouseholdMember.ts
  'Add Household Member': 29,
  'Create a login for another person in an existing household. A household can have up to 6 people.': 30,
  Role: 31,
  'Members can edit accounts and transactions. Admins can also manage the household. Viewers can only look.': 32,
  Member: 33,
  Admin: 34,
  Viewer: 35,
  "Household Owner's Email": 36,
  'Only needed when this server has more than one household.': 37,
  'Already a Household Member': 38,
  'This person already belongs to the household. Nothing was changed.': 39,
  'Household Member Added': 40,
  // actions/listAccounts.ts
  'List Accounts': 41,
  'Show every account, whether it can sign in, and whether it uses two-factor authentication': 42,
  'No accounts yet. Run Create Admin Account to add the first.': 43,
  'Two-factor authentication is on': 44,
  'Two-factor authentication is off': 45,
  Enabled: 46,
  Disabled: 47,
  // actions/resetAccountPassword.ts
  'Reset Account Password': 48,
  'Give an account a new random password, for when it is forgotten': 49,
  'Replaces the current password and signs the account out everywhere.': 50,
  Account: 51,
  'Turn Off Two-Factor Authentication': 52,
  'Also deletes the passkeys of this account, which otherwise keep working after the reset. Needed when the authenticator app and the recovery codes are lost, or when a passkey must be revoked.': 53,
  'Password Reset': 54,
  'Save this password now, it is not shown again. The account is still disabled: run Disable or Enable Account to let it sign in.': 55,
  // actions/disableAccount.ts
  'Disable or Enable Account': 56,
  'Stop an account from signing in without deleting its data, or let it sign in again': 57,
  Change: 58,
  'Disabling signs the account out everywhere. Keep at least one owner or admin enabled in each household.': 59,
  Disable: 60,
  Enable: 61,
  'Account Disabled': 62,
  'Account Enabled': 63,
  'The account can no longer sign in. Its data is kept.': 64,
  'The account can sign in with its current password.': 65,
  'Westara could not complete the account action.': 66,
  'Westara did not return a generated password. Use Reset Account Password to set one.': 67,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
