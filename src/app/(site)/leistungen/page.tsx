import { getServices } from '@/lib/content'
import { pageMetadata } from '@/lib/seo'
import { PageHero, FinalCTA, EmptyState } from '@/components/ui'
import { ServiceGrid } from '@/components/ServiceGrid'
export async function generateMetadata() { return pageMetadata('Leistungen für Garten & Immobilie', 'Entdecken Sie die Leistungsbereiche von Levent Garten. Gartenpflege, Gestaltung und Objektbetreuung individuell anfragen.', '/leistungen', (await getServices()).length > 0) }
export default async function Page() { const services = await getServices(); return <><PageHero eyebrow="UNSERE LEISTUNGEN" title="Draußen. Gut aufgehoben." description="Alles für Ihren Garten und Ihre Außenanlagen. Finden Sie die passende Unterstützung für Ihre Wünsche." breadcrumbs={[{ label: 'Leistungen', href: '/leistungen' }]}/><section className="section"><div className="wrap">{services.length ? <ServiceGrid services={services}/> : <EmptyState title="Ihr Anliegen ist unser Ausgangspunkt.">Beschreiben Sie uns, was Sie für Ihren Außenbereich wünschen. Wir klären die Möglichkeiten persönlich mit Ihnen.</EmptyState>}</div></section><FinalCTA/></> }
