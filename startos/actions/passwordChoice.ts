import { i18n } from '../i18n'

export type PasswordChoice =
  | { kind: 'generate' }
  | { kind: 'own'; password: string }

/**
 * Empty password + empty confirmation means "generate". If either field is
 * filled, both must be present and identical. Passwords are compared as typed
 * (no trimming) and never logged.
 */
export function passwordChoice(
  password: string | null | undefined,
  confirmPassword: string | null | undefined,
): PasswordChoice {
  const pw = password ?? ''
  const confirm = confirmPassword ?? ''
  if (pw === '' && confirm === '') return { kind: 'generate' }
  if (pw === '') {
    throw new Error(
      i18n(
        'Enter the password as well, or leave both password fields empty to generate one.',
      ),
    )
  }
  if (confirm === '') {
    throw new Error(i18n('Confirm the password by typing it again.'))
  }
  if (pw !== confirm) {
    throw new Error(
      i18n(
        'The two passwords do not match. Type the same password in both fields.',
      ),
    )
  }
  return { kind: 'own', password: pw }
}

/** Script error text for the UI. Removes a typed password if it ever appears. */
export function scriptError(
  jsonError: string | undefined,
  stderr: unknown,
  exitCode: number | null,
  typedPassword: string | undefined,
  fallback: string,
): string {
  let text = (jsonError || String(stderr || '')).trim()
  if (!text) text = `${fallback} (exit ${exitCode})`
  if (typedPassword) text = text.split(typedPassword).join('********')
  return text
}
