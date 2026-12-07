'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from 'lucide-react'
import type { ProjectPhoto } from '@/lib/project-photos'
import './project-photo-gallery.css'

export function ProjectPhotoGallery({ photos }: { photos: ProjectPhoto[] }) {
  const [selectedProject, setSelectedProject] = useState('')
  const [activeID, setActiveID] = useState<string>()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const titleID = useId()
  const descriptionID = useId()
  const gridID = useId()
  const projects = Array.from(new Map(photos.map(photo => [photo.projectSlug, photo.projectTitle])))
  const visible = photos.filter(photo => !selectedProject || photo.projectSlug === selectedProject)
  const activeIndex = visible.findIndex(photo => photo.id === activeID)
  const active = visible[activeIndex]
  const isOpen = Boolean(active)

  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
    return () => { document.body.style.overflow = previousOverflow }
  }, [isOpen])

  const close = () => dialog.current?.close()
  const move = (direction: number) => {
    const next = visible[(activeIndex + direction + visible.length) % visible.length]
    if (next) setActiveID(next.id)
  }

  return <section className="section photo-gallery" aria-label="Originalfotos unserer Arbeiten">
    <div className="wrap">
      {projects.length > 1 && <div className="photo-gallery-filters" role="group" aria-label="Fotos nach Projekt filtern">
        <button type="button" aria-pressed={!selectedProject} aria-controls={gridID} onClick={() => setSelectedProject('')}>Alle Fotos</button>
        {projects.map(([slug, title]) => <button type="button" key={slug} aria-pressed={selectedProject === slug} aria-controls={gridID} onClick={() => setSelectedProject(slug)}>{title}</button>)}
      </div>}
      <div className="photo-gallery-summary"><p role="status">{visible.length} {visible.length === 1 ? 'Originalfoto' : 'Originalfotos'}{selectedProject ? ` · ${projects.find(([slug]) => slug === selectedProject)?.[1]}` : ''}</p><p>Wählen Sie ein Foto, um es vollständig zu betrachten.</p></div>
      {visible.length ? <div className="photo-gallery-grid" id={gridID}>
        {visible.map(photo => <figure className="photo-gallery-card" key={photo.id}>
          <button type="button" className="photo-gallery-trigger" aria-label={`Foto vergrößern: ${photo.source.alt}`} onClick={event => { trigger.current = event.currentTarget; setActiveID(photo.id) }}>
            <Image src={photo.source.url!} alt={photo.source.alt} width={photo.source.width || 1200} height={photo.source.height || 1600} sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 1000px) 45vw, 30vw"/>
            <span className="photo-gallery-expand" aria-hidden="true"><Expand size={19}/></span>
          </button>
          <figcaption><p>{photo.caption}</p><Link href={photo.projectHref}>{photo.projectTitle}<ArrowUpRight size={16}/></Link></figcaption>
        </figure>)}
      </div> : <div className="photo-gallery-empty"><h2>Unsere Fotogalerie wächst.</h2><p>Hier finden Sie künftig Originalfotos unserer veröffentlichten Arbeiten.</p><Link className="text-link" href="/referenzen">Unsere Arbeiten ansehen<ArrowUpRight size={18}/></Link></div>}
    </div>
    <dialog className="photo-gallery-dialog" ref={dialog} aria-labelledby={titleID} aria-describedby={descriptionID}
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === dialog.current) close() }}
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || visible.length < 2) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1) }
      }}
      onClose={() => { setActiveID(undefined); trigger.current?.focus() }}>
      {active && <div className="photo-gallery-dialog-content">
        <div className="photo-gallery-dialog-header"><p id={titleID}>{active.projectTitle}</p><button type="button" className="photo-gallery-close" aria-label="Foto schließen" autoFocus onClick={close}><X size={24}/></button></div>
        <div className="photo-gallery-full-frame"><Image key={active.id} src={active.source.url!} alt={active.source.alt} width={active.source.width || 1200} height={active.source.height || 1600} sizes="(max-width: 700px) 95vw, 85vw" loading="eager"/></div>
        <div className="photo-gallery-dialog-footer"><div><p id={descriptionID}>{active.caption}</p><Link href={active.projectHref} onClick={close}>Zum Projekt<ArrowUpRight size={16}/></Link></div><div className="photo-gallery-controls"><button type="button" aria-label="Vorheriges Foto" onClick={() => move(-1)} disabled={visible.length < 2}><ArrowLeft size={21}/></button><span aria-live="polite" aria-atomic="true">{activeIndex + 1} / {visible.length}</span><button type="button" aria-label="Nächstes Foto" onClick={() => move(1)} disabled={visible.length < 2}><ArrowRight size={21}/></button></div></div>
      </div>}
    </dialog>
  </section>
}
