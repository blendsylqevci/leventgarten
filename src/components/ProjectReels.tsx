'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, X } from 'lucide-react'
import './project-reels.css'

export type ReelItem = {
  id: string
  title: string
  description: string
  url: string
  mimeType: string
  poster: string
  width: number
  height: number
  transcript: string
  captionsURL?: string
  projectHref: string
  category?: string
  durationSeconds?: number
  preview?: boolean
}

function duration(seconds?: number) {
  if (!seconds || !Number.isFinite(seconds) || seconds < 0) return undefined
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
}

function releaseVideo(video: HTMLVideoElement | null) {
  if (!video) return
  video.pause()
  video.removeAttribute('src')
  video.querySelectorAll('source').forEach(source => source.removeAttribute('src'))
  video.load()
}

export function ProjectReels({ items }: { items: ReelItem[] }) {
  const headingID = useId()
  const dialogTitleID = useId()
  const railID = useId()
  const rail = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const [active, setActive] = useState<ReelItem>()
  const [playbackError, setPlaybackError] = useState(false)
  const [range, setRange] = useState({ first: 0, last: 0, atStart: true, atEnd: items.length <= 1 })

  useEffect(() => {
    const element = rail.current
    if (!element) return
    const update = () => {
      const bounds = element.getBoundingClientRect()
      const visible = Array.from(element.children).flatMap((child, index) => {
        const card = child.getBoundingClientRect()
        return card.right > bounds.left + 1 && card.left < bounds.right - 1 ? [index] : []
      })
      if (visible.length) setRange(previous => {
        const next = { first: visible[0], last: visible[visible.length - 1], atStart: element.scrollLeft <= 1, atEnd: element.scrollLeft + element.clientWidth >= element.scrollWidth - 1 }
        return previous.first === next.first && previous.last === next.last && previous.atStart === next.atStart && previous.atEnd === next.atEnd ? previous : next
      })
    }
    const frame = requestAnimationFrame(update)
    const observer = new ResizeObserver(update)
    observer.observe(element)
    element.addEventListener('scroll', update, { passive: true })
    return () => { cancelAnimationFrame(frame); observer.disconnect(); element.removeEventListener('scroll', update) }
  }, [items.length])

  useEffect(() => {
    if (!active) return
    const element = dialog.current
    const player = video.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (element && !element.open) element.showModal()
    return () => { releaseVideo(player); document.body.style.overflow = previousOverflow }
  }, [active])

  const close = () => {
    releaseVideo(video.current)
    dialog.current?.close()
  }
  const move = (direction: number) => {
    const element = rail.current
    if (!element) return
    element.scrollBy({ left: direction * element.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  if (!items.length) return null

  return <section className="section project-reels" aria-labelledby={headingID}>
    <div className="wrap">
      <div className="reels-heading"><span className="eyebrow"><span/>EINBLICKE VOR ORT</span><h2 id={headingID}>Unsere Arbeit.<br className="reels-mobile-break"/> In Bewegung.</h2></div>
      {items.some(item => item.preview) && <p className="reels-preview-note">Lokale Vorschau · diese Aufnahmen sind noch nicht veröffentlicht.</p>}
      <div className="reels-layout">
        <div className="reels-rail" id={railID} ref={rail} role="group" aria-label="Projektvideos">
          {items.map(item => <article className="reel-card" key={item.id}>
            <button className="reel-trigger" aria-label={`Video ansehen: ${item.title}`} onClick={event => { trigger.current = event.currentTarget; setPlaybackError(false); setActive(item) }}>
              <span className="reel-frame"><Image src={item.poster} alt="" fill sizes="(max-width: 700px) 78vw, (max-width: 1100px) 45vw, 24vw"/>
                {duration(item.durationSeconds) && <span className="reel-duration">{duration(item.durationSeconds)}</span>}
                <span className="reel-play" aria-hidden="true"><Play size={22} fill="currentColor" strokeWidth={1.2}/></span>
              </span>
              <span className="reel-caption"><span className="reel-title">{item.title}</span>{item.category && <span className="reel-category">{item.category}</span>}</span>
            </button>
          </article>)}
        </div>
        <div className="reels-intro">
          <p>Einblicke direkt vor Ort: Entdecken Sie unsere Arbeiten in kurzen Videos – mit Rundgängen durch Gärten und Außenanlagen.</p>
          <div className="reels-controls"><div className="reels-arrows"><button type="button" aria-label="Vorherige Videos" aria-controls={railID} disabled={range.atStart} onClick={() => move(-1)}><ArrowLeft size={19}/></button><button type="button" aria-label="Weitere Videos" aria-controls={railID} disabled={range.atEnd} onClick={() => move(1)}><ArrowRight size={19}/></button></div><span className="reels-counter" aria-live="polite" aria-atomic="true">{range.first + 1}{range.last !== range.first ? `–${range.last + 1}` : ''} / {items.length}</span></div>
          <Link className="text-link reels-all" href="/referenzen?format=videos">Alle Videos ansehen <ArrowUpRight size={17}/></Link>
        </div>
      </div>
    </div>
    <dialog className="reel-dialog" ref={dialog} aria-labelledby={dialogTitleID} onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === dialog.current) close() }} onClose={() => { releaseVideo(video.current); setActive(undefined); trigger.current?.focus() }}>
      {active && <div className="reel-dialog-content">
        <button type="button" className="reel-close" aria-label="Video schließen" autoFocus onClick={close}><X size={23}/></button>
        <div className="reel-player-wrap"><video ref={video} controls playsInline autoPlay muted preload="none" poster={active.poster} width={active.width} height={active.height} aria-label={active.title} onError={() => setPlaybackError(true)}><source src={active.url} type={active.mimeType}/>{active.captionsURL && <track kind="captions" src={active.captionsURL} srcLang="de" label="Deutsch" default/>}Ihr Browser kann dieses Video nicht wiedergeben. <a href={active.url}>Videodatei öffnen</a>.</video></div>
        <div className="reel-dialog-copy">{active.category && <p className="reel-dialog-category">{active.category}</p>}<h3 id={dialogTitleID}>{active.title}</h3><p>{active.description}</p>
          {playbackError && <p className="reel-playback-error" role="alert">Dieses Video konnte nicht geladen werden. <a href={active.url}>Videodatei öffnen</a>.</p>}
          <details className="reel-transcript"><summary>Video als Text: Ablauf und Inhalt</summary>{active.transcript.split('\n\n').filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</details>
          <Link href={active.projectHref} onClick={close} className="text-link">Zum Projekt <ArrowUpRight size={17}/></Link>
        </div>
      </div>}
    </dialog>
  </section>
}
