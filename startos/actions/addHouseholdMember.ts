import { i18n } from '../i18n'
import { sdk } from '../sdk'
import {
  accountCredentials,
  runAccountScript,
  saveGeneratedPasswordMessage,
} from '../utils'

const { InputSpec, Value } = sdk

export const addHouseholdMember = sdk.Action.withInput(
  'add-household-member',
  async () => ({
    name: i18n('Add Household Member'),
    description: i18n(
      'Create a login for another person in an existing household. A household can have up to 6 people.',
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: i18n('Accounts'),
    visibility: 'enabled',
  }),
  InputSpec.of({
    email: Value.text({
      name: i18n('Email'),
      description: i18n('Used only to sign in. Westara sends no email.'),
      required: true,
      default: null,
      inputmode: 'email',
      placeholder: 'member@example.com',
    }),
    displayName: Value.text({
      name: i18n('Display Name'),
      description: i18n('Defaults to the part of the email before the @.'),
      required: false,
      default: null,
      maxLength: 80,
    }),
    role: Value.select({
      name: i18n('Role'),
      description: i18n(
        'Members can edit accounts and transactions. Admins can also manage the household. Viewers can only look.',
      ),
      default: 'member',
      values: {
        member: i18n('Member'),
        admin: i18n('Admin'),
        viewer: i18n('Viewer'),
      },
    }),
    household: Value.text({
      name: i18n("Household Owner's Email"),
      description: i18n(
        'Only needed when this server has more than one household.',
      ),
      required: false,
      default: null,
      inputmode: 'email',
      placeholder: 'owner@example.com',
    }),
  }),
  async () => {},
  async ({ effects, input }) => {
    const result = await runAccountScript<
      | { status: 'created'; email: string; password: string }
      | { status: 'already_member' }
    >(effects, 'add-household-member', [
      '--email',
      input.email,
      '--generate',
      '--role',
      input.role,
      ...(input.displayName ? ['--name', input.displayName] : []),
      ...(input.household ? ['--household', input.household] : []),
    ])

    if (result.status === 'already_member') {
      return {
        version: '1',
        title: i18n('Already a Household Member'),
        message: i18n(
          'This person already belongs to the household. Nothing was changed.',
        ),
        result: null,
      }
    }

    return {
      version: '1',
      title: i18n('Household Member Added'),
      message: saveGeneratedPasswordMessage(),
      result: accountCredentials(result.email, result.password),
    }
  },
)
