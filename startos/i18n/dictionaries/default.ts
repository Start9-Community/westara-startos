export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting Westara!': 0,
  Database: 1,
  'Waiting for PostgreSQL to be ready': 2,
  'PostgreSQL is ready': 3,
  'Web Interface': 4,
  'Westara is ready': 5,
  'Westara is not ready': 6,
  Scheduler: 7,
  'Scheduler is running': 8,

  // interfaces.ts
  'Web UI': 9,
  'The Westara web interface': 10,

  // primaryUrl.ts
  'Set Primary URL': 11,
  'Choose the URL Westara uses for sign-in links and callbacks. Westara restarts to apply the change.': 12,
  URL: 13,
  'Choose the address Westara uses for sign-in links.': 14,

  // actions/listAccounts.ts
  'List Accounts': 15,
  'List existing Westara accounts and their two-factor authentication (2FA) status.': 16,
  'Westara Accounts': 17,
  'No accounts exist yet. Run the action "Create Admin Account" to create the first admin account.': 18,
  'Accounts found in the local Westara database.': 19,
  '2FA enabled': 20,
  '2FA off': 21,

  // actions/resetAccountPassword.ts
  'Reset Account Password': 22,
  'Set a new password for an existing Westara account: generate a random one, or enter your own. All active sessions are revoked.': 23,
  'Leave both password fields empty to generate a random password, shown ONCE in the result below and never saved or logged. A password you enter is never shown, saved or logged. Active sessions for this account will be signed out.': 24,
  'Account Email': 25,
  'Email address of the existing Westara account (run "List Accounts" to check).': 26,
  'Also Clear Two-Factor Authentication (2FA)': 27,
  'Turn on only if you lost access to your authenticator app and recovery codes.': 28,
  'Password Reset Complete': 29,
  'Copy the generated password now — it is shown once and never stored or logged. All previous sessions have been revoked.': 30,
  'The password is now the one you entered (not shown). All previous sessions have been revoked.': 31,
  Account: 32,
  'New Password (shown once)': 33,
  'Two-Factor Cleared': 34,
  Yes: 35,
  No: 36,

  // actions/checkHealth.ts
  'Check Health': 37,
  'Query Westara /api/health/ready and report environment, database, migration, and RLS role readiness.': 38,
  'Westara Health Check': 39,
  'Overall Status': 40,
  Environment: 41,
  Migrations: 42,
  'Database Role (RLS)': 43,
  OK: 44,
  FAIL: 45,

  // actions/createAdminAccount.ts & passwordChoice.ts
  'Create Admin Account': 46,
  'Create a Westara admin account with its own household. Use this for the first account or to add another household admin.': 47,
  'If accounts already exist, this adds another admin account with its own household. An email that is already used is refused. A generated password is shown ONCE in the result and never saved or logged.': 48,
  'Admin Email': 49,
  'Email address for the new admin account. It is marked as verified.': 50,
  'Display Name (optional)': 51,
  'Leave empty to use the part of the email before "@". At most 80 characters.': 52,
  'Base Currency': 53,
  "The household's base currency. You can change it later in Westara under Settings → Household.": 54,
  'Timezone (optional)': 55,
  'IANA timezone, e.g. Europe/Berlin. Leave empty for Europe/Berlin.': 56,
  'Password (optional)': 57,
  'Leave empty to generate a random 24-character password. Otherwise at least 10 characters, not a common password, not one repeated character, and must not contain the email name.': 58,
  'Confirm Password': 59,
  'Repeat the password above. Leave empty when the password is empty.': 60,
  'Enter an email address.': 61,
  'The account was created, but no generated password was returned. Use "Reset Account Password" to set one.': 62,
  'Admin Account Created': 63,
  'Copy the generated password now — it is shown once and never stored or logged. Then sign in at /login.': 64,
  'Sign in at /login with the email and the password you entered.': 65,
  'Display Name': 66,
  'Generated Password (shown once)': 67,
  Password: 68,
  'Set to the password you entered (not shown).': 69,
  'New Password (optional)': 70,
  'Enter the password as well, or leave both password fields empty to generate one.': 71,
  'Confirm the password by typing it again.': 72,
  'The two passwords do not match. Type the same password in both fields.': 73,

  // actions/addHouseholdMember.ts
  'Add Household Member': 74,
  'Create a login and add it to an existing Westara household (up to 6 people per household, owner included).': 75,
  'A generated password is shown ONCE in the result and never saved or logged. Re-running for someone already in the household leaves their account and password unchanged.': 76,
  'Member Email': 77,
  'Email address for the new household member. It is marked as verified.': 78,
  'Household Role': 79,
  'Permission level in the household. Member can edit accounts and transactions; Admin can also manage household settings; Viewer is read-only.': 80,
  Member: 81,
  Admin: 82,
  Viewer: 83,
  'Household (optional)': 84,
  'Household ID or owner email. Leave empty when only one household exists on this server.': 85,
  'Already a Household Member': 86,
  'This email is already a member of the household. Nothing was changed and the existing password stays.': 87,
  'Household Member Added': 88,

  // actions/disableAccount.ts
  'Disable / Re-enable Account': 89,
  'Turn an existing Westara login off without deleting its data, or turn a disabled login back on.': 90,
  'Disabling signs the account out everywhere and revokes its MCP grants. The last enabled household owner or admin cannot be disabled. Re-enabling does not restore previous MCP grants.': 91,
  Action: 92,
  'Disable blocks sign-in and revokes active sessions and MCP grants without deleting data. Re-enable restores sign-in with the previous password.': 93,
  'Disable account': 94,
  'Re-enable account': 95,
  'Account Disabled': 96,
  'Account Enabled': 97,
  'This account was already disabled. Nothing was changed.': 98,
  'This account was already enabled. Nothing was changed.': 99,
  'The account is now disabled. Active sessions and MCP grants were revoked; household data is kept.': 100,
  'The account is enabled again and can sign in with its previous password. Any MCP connectors must be reconnected.': 101,
  Status: 102,
  Disabled: 103,
  Enabled: 104,
  Changed: 105,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
