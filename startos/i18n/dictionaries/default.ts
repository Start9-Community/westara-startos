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

  // actions/configureRegistration.ts
  'Registration & Setup': 15,
  'Control public sign-ups and optionally require a one-time token on /setup before the first admin account is created. Westara restarts to apply changes.': 16,
  'Allow Public Sign-ups': 17,
  'When off (recommended), only the first account can be created at /setup and additional household members join via invite link.': 18,
  'Setup Token (optional)': 19,
  'Optional one-time code required on /setup until the first account exists. Leave empty on a private LAN.': 20,
  'Registration settings saved': 21,
  'Westara will restart to apply the updated registration and setup settings.': 22,
  'Public Sign-ups': 23,
  Enabled: 24,
  'Disabled (invite-only)': 25,
  'Setup Token': 26,
  Configured: 27,
  'Not set': 28,

  // actions/configureEmail.ts
  'Email Delivery (Resend)': 29,
  'Optional outbound email via Resend for household invites and notifications. Leave empty to run without outbound email (invites still work via copyable link). Generic SMTP is not supported by Westara. Westara restarts to apply changes.': 30,
  'Resend API Key': 31,
  'Your Resend API key (starts with re_). Stored on the service volume and masked in the UI.': 32,
  'Sender Address (EMAIL_FROM)': 33,
  'Verified sender address in your Resend account, e.g. Westara <notifications@mail.example.com>.': 34,
  'Reply-To Address (optional)': 35,
  'Optional Reply-To header address for outbound emails.': 36,
  'Email settings saved': 37,
  'Westara will restart to apply the updated Resend email settings.': 38,
  'Outbound Email': 39,
  'Configured (Resend)': 40,
  'Disabled (copyable invite links only)': 41,

  // actions/listAccounts.ts
  'List Accounts': 42,
  'List existing Westara accounts and their two-factor authentication (2FA) status.': 43,
  'Westara Accounts': 44,
  'No accounts exist yet. Open Launch UI and visit /setup to create the first admin account.': 45,
  'Accounts found in the local Westara database.': 46,
  '2FA enabled': 47,
  '2FA off': 48,

  // actions/resetAccountPassword.ts
  'Reset Account Password': 49,
  'Generate a new random password for an existing Westara account and revoke all active sessions.': 50,
  'The new password is generated randomly, shown ONCE in the result below, and never saved or logged. Active sessions for this account will be signed out.': 51,
  'Account Email': 52,
  'Email address of the existing Westara account (run "List Accounts" to check).': 53,
  'Also Clear Two-Factor Authentication (2FA)': 54,
  'Turn on only if you lost access to your authenticator app and recovery codes.': 55,
  'Password Reset Complete': 56,
  'Copy the generated password now — it is shown once and never stored or logged. All previous sessions have been revoked.': 57,
  Account: 58,
  'New Password (shown once)': 59,
  'Two-Factor Cleared': 60,
  Yes: 61,
  No: 62,

  // actions/checkHealth.ts
  'Check Health': 63,
  'Query Westara /api/health/ready and report environment, database, migration, and RLS role readiness.': 64,
  'Westara Health Check': 65,
  'Overall Status': 66,
  Environment: 67,
  Migrations: 68,
  'Database Role (RLS)': 69,
  OK: 70,
  FAIL: 71,

  // 1.1.1: create admin account + own password on reset
  'Create Admin Account': 72,
  'Create a Westara admin account with its household directly, without the /setup page. Use it for the first account or to add another admin.': 73,
  'If accounts already exist, this adds another admin account with its own household. An email that is already used is refused. A generated password is shown ONCE in the result and never saved or logged.': 74,
  'Admin Email': 75,
  'Email address for the new admin account. It is marked as verified.': 76,
  'Display Name (optional)': 77,
  'Leave empty to use the part of the email before "@". At most 80 characters.': 78,
  'Base Currency': 79,
  "The household's base currency. You can change it later in Westara under Settings → Household.": 80,
  'Timezone (optional)': 81,
  'IANA timezone, e.g. Europe/Berlin. Leave empty for Europe/Berlin.': 82,
  'Password (optional)': 83,
  'Leave empty to generate a random 24-character password. Otherwise at least 10 characters, not a common password, not one repeated character, and must not contain the email name.': 84,
  'Confirm Password': 85,
  'Repeat the password above. Leave empty when the password is empty.': 86,
  'Enter an email address.': 87,
  'The account was created, but no generated password was returned. Use "Reset Account Password" to set one.': 88,
  'Admin Account Created': 89,
  'Copy the generated password now — it is shown once and never stored or logged. Then sign in at /login.': 90,
  'Sign in at /login with the email and the password you entered.': 91,
  'Display Name': 92,
  'Generated Password (shown once)': 93,
  Password: 94,
  'Set to the password you entered (not shown).': 95,
  'New Password (optional)': 96,
  'Set a new password for an existing Westara account: generate a random one, or enter your own. All active sessions are revoked.': 97,
  'Leave both password fields empty to generate a random password, shown ONCE in the result below and never saved or logged. A password you enter is never shown, saved or logged. Active sessions for this account will be signed out.': 98,
  'The password is now the one you entered (not shown). All previous sessions have been revoked.': 99,
  'Enter the password as well, or leave both password fields empty to generate one.': 100,
  'Confirm the password by typing it again.': 101,
  'The two passwords do not match. Type the same password in both fields.': 102,
  'No accounts exist yet. Run the action "Create Admin Account", or open Launch UI and visit /setup, to create the first admin account.': 103,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
