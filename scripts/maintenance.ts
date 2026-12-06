import { runMaintenance } from '../src/lib/maintenance'
import { getCMS } from '../src/lib/content'
console.log(JSON.stringify({ event: 'maintenance', ...await runMaintenance({ dryRun: !process.argv.includes('--execute') }) }))
await (await getCMS()).destroy()
