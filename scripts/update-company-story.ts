import { getPayload } from 'payload'
import config from '../src/payload.config'
import { companyStory } from '../src/lib/company-story'

const payload = await getPayload({ config })
try {
  // Owner-authorized copy update only. All contact details and publication
  // approvals remain as currently stored; no other global fields are supplied.
  const current = await payload.findGlobal({ slug: 'company' })
  if (current.aboutText === companyStory.summary) {
    console.log('Die bestätigte Unternehmensgeschichte ist bereits gespeichert.')
  } else {
    await payload.updateGlobal({ slug: 'company', data: { aboutText: companyStory.summary } })
    console.log('Unternehmensgeschichte aktualisiert. Keine Freigaben oder Kontaktdaten geändert.')
  }
} finally {
  await payload.destroy()
}
