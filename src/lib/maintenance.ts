import { getCMS, getCompany } from './content'
import { notifySubmission } from './submission'
export async function runMaintenance({ dryRun = false }: { dryRun?: boolean } = {}) {
  const cms = await getCMS(); const company = await getCompany()
  if (dryRun) {
    const cutoff = new Date(Date.now() - (company.retentionDays || 180) * 86400000).toISOString()
    const records = await Promise.all((['quote-requests', 'contact-messages'] as const).map(async collection => ({ collection, eligibleClosedRecords: (await cms.count({ collection, where: { status: { in: ['completed', 'declined'] }, updatedAt: { less_than: cutoff } } })).totalDocs, pendingNotifications: (await cms.count({ collection, where: { notificationStatus: { in: ['pending', 'failed'] }, notificationAttempts: { less_than: 5 }, createdAt: { greater_than: new Date(Date.now() - 23 * 3600000).toISOString(), less_than: new Date(Date.now() - 60000).toISOString() } } })).totalDocs })))
    return { dryRun: true, records, filesOlderThanOneDay: (await cms.count({ collection: 'customer-files', where: { createdAt: { less_than: new Date(Date.now() - 86400000).toISOString() } } })).totalDocs, changedRecords: 0 }
  }
  const client = await cms.db.pool.connect()
  try {
    const lock = await client.query('SELECT pg_try_advisory_lock(719202612) AS locked')
    if (!lock.rows[0].locked) return { skipped: true }
    let retried = 0; let deleted = 0; let orphanFiles = 0
    const cutoff = new Date(Date.now() - (company.retentionDays || 180) * 86400000).toISOString()
    for (const collection of ['quote-requests', 'contact-messages'] as const) {
      const pending = await cms.find({ collection, limit: 100, where: { notificationStatus: { in: ['pending', 'failed'] }, notificationAttempts: { less_than: 5 }, createdAt: { greater_than: new Date(Date.now() - 23 * 3600000).toISOString(), less_than: new Date(Date.now() - 60000).toISOString() } } })
      for (const doc of pending.docs) { await notifySubmission(cms, collection, doc.id); retried++ }
      const expired = await cms.find({ collection, limit: 100, depth: 0, where: { status: { in: ['completed', 'declined'] }, updatedAt: { less_than: cutoff } } })
      for (const doc of expired.docs) {
        const files = doc.files || []; await cms.delete({ collection, id: doc.id })
        for (const file of files) await cms.delete({ collection: 'customer-files', id: typeof file === 'object' ? file.id : file })
        deleted++
      }
    }
    const candidates = await cms.find({ collection: 'customer-files', depth: 0, limit: 100, where: { createdAt: { less_than: new Date(Date.now() - 86400000).toISOString() } } })
    for (const file of candidates.docs) {
      const refs = await Promise.all((['quote-requests', 'contact-messages'] as const).map(collection => cms.count({ collection, where: { files: { contains: file.id } } })))
      if (refs.every(r => r.totalDocs === 0)) { await cms.delete({ collection: 'customer-files', id: file.id }); orphanFiles++ }
    }
    await cms.db.pool.query('DELETE FROM levent_rate_limits WHERE expires_at < NOW()')
    return { retried, deleted, orphanFiles }
  } finally { await client.query('SELECT pg_advisory_unlock(719202612)'); client.release() }
}
