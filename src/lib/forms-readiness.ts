type FormsEnvironment = Readonly<Record<string, string | undefined>>
type PublicationApproval = { launchApproved?: boolean | null; legalApproved?: boolean | null }

const baseEnvironmentKeys = ['DATABASE_URL', 'PAYLOAD_SECRET', 'SITE_URL'] as const
const formEnvironmentKeys = [
  ...baseEnvironmentKeys,
  'RESEND_API_KEY', 'EMAIL_FROM', 'NOTIFICATION_EMAIL',
  'S3_BUCKET', 'S3_ENDPOINT', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY',
  'TURNSTILE_SECRET_KEY', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
] as const

/** Used by server-rendered pages, request guards and the launch check. Never pass env to the browser. */
export function getMissingFormEnvironmentKeys(env: FormsEnvironment) {
  return formEnvironmentKeys.filter(key => !env[key]?.trim())
}

/** Contact-only launch is selected explicitly; an unset mode keeps the full checks. */
export function getMissingLaunchEnvironmentKeys(env: FormsEnvironment) {
  const required: readonly string[] = env.FORMS_ENABLED === 'false' ? baseEnvironmentKeys : [...formEnvironmentKeys, 'CRON_SECRET']
  const missing = required.filter(key => !env[key]?.trim())
  if (env.FORMS_ENABLED !== 'true' && env.FORMS_ENABLED !== 'false') missing.push('FORMS_ENABLED')
  return missing
}

/** Configuration readiness does not replace a real storage, mail or challenge verification. */
export function getFormsReadiness({ env, preview = false, publication }: {
  env: FormsEnvironment
  preview?: boolean
  publication?: PublicationApproval
}) {
  const missingEnvironment = getMissingFormEnvironmentKeys(env)
  const secretReady = (env.PAYLOAD_SECRET?.trim().length || 0) >= 32
  let site: URL | undefined
  try { site = new URL(env.SITE_URL || '') } catch { /* An invalid site URL cannot enable forms. */ }
  const localhost = site && ['localhost', '127.0.0.1'].includes(site.hostname)
  const localPreview = preview && env.LOCAL_PREVIEW === 'true' && !env.VERCEL && Boolean(localhost)
  const productionSite = site?.protocol === 'https:' && !localhost && !site.username && !site.password
  const enabled = env.FORMS_ENABLED === 'true' || (localPreview && env.FORMS_ENABLED === undefined)

  // The local preview can use test data without external services. A deployed preview never can.
  const ready = enabled && secretReady && (localPreview || (
    missingEnvironment.length === 0 && productionSite &&
    publication?.launchApproved === true && publication.legalApproved === true
  ))
  return { ready: Boolean(ready), missingEnvironment }
}
