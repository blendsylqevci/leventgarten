import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Service } from '@/payload-types'
import { imagePresentation } from '@/lib/image-presentation'
import './service-image-presentation.css'

export function ServiceGrid({ services, compact = false }: { services: Service[]; compact?: boolean }) {
  return <div className={`service-grid ${compact ? 'compact' : ''}`}>{services.filter(s => !s.parent).map((s, i) => {
    const image = imagePresentation(s.media, s.image || undefined, s.imageAlt || s.title)
    return <Link href={`/leistungen/${s.slug}`} className={`service-tile service-${i}`} key={s.slug}>
      <Image src={image.src} alt={image.alt} fill sizes={i < 2 ? '(max-width: 700px) 100vw, 50vw' : '(max-width: 700px) 100vw, 33vw'}/>
      <div className="service-tile-top"><span className="tile-number">0{i + 1} <span> / LEVENT GARTEN</span></span><span className="service-image-note">{image.note}</span></div>
      <div className="tile-bottom"><div><h3>{s.shortTitle}</h3>{i < 2 && <p>{s.description}</p>}</div><span className="tile-arrow"><ArrowUpRight size={22}/></span></div>
    </Link>
  })}</div>
}
