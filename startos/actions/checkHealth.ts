import { sdk } from '../sdk'
import { i18n } from '../i18n'
import { uiPort } from '../utils'

type HealthReadyPayload = {
  ready: boolean
  checks: {
    env: boolean
    db: boolean
    migrations: boolean
    role: boolean
  }
}

export const checkHealth = sdk.Action.withoutInput(
  'check-health',
  async ({ effects }) => ({
    name: i18n('Check Health'),
    description: i18n(
      'Query Westara /api/health/ready and report environment, database, migration, and RLS role readiness.',
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  async ({ effects }) => {
    const probeScript = `
      (async () => {
        const res = await fetch('http://127.0.0.1:${uiPort}/api/health/ready', {
          signal: AbortSignal.timeout(5000),
        });
        const text = await res.text();
        console.log(JSON.stringify({ status: res.status, body: text }));
      })().catch((err) => {
        console.error(err instanceof Error ? err.message : String(err));
        process.exit(1);
      });
    `

    const probe = await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'main' },
      null,
      'check-health',
      async (sub) => {
        const res = await sub.exec(['node', '-e', probeScript], {
          timeout: 10_000,
        })
        if (res.exitCode !== 0) {
          const errText = String(res.stderr || res.stdout || '').trim()
          throw new Error(
            errText || `Health endpoint unreachable (exit ${res.exitCode})`,
          )
        }
        return JSON.parse(String(res.stdout)) as {
          status: number
          body: string
        }
      },
    )

    let payload: HealthReadyPayload | null = null
    try {
      payload = JSON.parse(probe.body) as HealthReadyPayload
    } catch {
      payload = null
    }

    const ready = probe.status === 200 && payload?.ready === true
    const checks = payload?.checks

    return {
      version: '1',
      title: i18n('Westara Health Check'),
      message: ready ? i18n('Westara is ready') : i18n('Westara is not ready'),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Overall Status'),
            description: null,
            value: `${ready ? i18n('OK') : i18n('FAIL')} (HTTP ${probe.status})`,
            copyable: false,
            qr: false,
            masked: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Environment'),
            description: null,
            value: checks?.env ? i18n('OK') : i18n('FAIL'),
            copyable: false,
            qr: false,
            masked: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Database'),
            description: null,
            value: checks?.db ? i18n('OK') : i18n('FAIL'),
            copyable: false,
            qr: false,
            masked: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Migrations'),
            description: null,
            value: checks?.migrations ? i18n('OK') : i18n('FAIL'),
            copyable: false,
            qr: false,
            masked: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Database Role (RLS)'),
            description: null,
            value: checks?.role ? i18n('OK') : i18n('FAIL'),
            copyable: false,
            qr: false,
            masked: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
