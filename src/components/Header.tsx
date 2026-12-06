'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Menu, X, ArrowRight } from 'lucide-react'
import { Brand } from './Brand'

type Item = { slug: string; shortTitle: string }
export function Header({ services, logo }: { services: Item[]; logo?: string }) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mega, setMega] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 30)
    const outside = (e: PointerEvent) => { if (!header.current?.contains(e.target as Node)) setMega(false) }
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape' && menuButton.current?.getAttribute('aria-expanded') === 'true') { setMega(false); menuButton.current?.focus() } }
    scroll(); window.addEventListener('scroll', scroll, { passive: true }); document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape)
    return () => { window.removeEventListener('scroll', scroll); document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [])
  const close = () => { setMega(false); dialog.current?.close() }
  const links = [{ href: '/', label: 'Startseite' }, { href: '/referenzen', label: 'Unsere Arbeiten' }, { href: '/ueber-uns', label: 'Über uns' }, { href: '/einsatzgebiete', label: 'Einsatzgebiete' }, { href: '/kontakt', label: 'Kontakt' }]
  return <header ref={header} className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
    <div className="header-inner wrap"><Brand logo={logo}/><nav className="desktop-nav" aria-label="Hauptnavigation">
      <Link href="/" aria-current={pathname === '/' ? 'page' : undefined} onClick={close}>Startseite</Link>
      <button ref={menuButton} aria-expanded={mega} aria-controls="services-menu" onClick={() => setMega(!mega)} className={mega ? 'active' : ''} aria-current={pathname.startsWith('/leistungen') ? 'page' : undefined}>Leistungen <ChevronDown size={13}/></button>
      {links.slice(1).map(link => <Link key={link.href} href={link.href} onClick={close} aria-current={pathname === link.href ? 'page' : undefined}>{link.label}</Link>)}
    </nav><Link href="/angebot-anfragen" onClick={close} className="button header-cta">Angebot anfragen <ArrowUpRight size={17}/></Link><button className="mobile-menu-toggle" onClick={() => dialog.current?.showModal()} aria-label="Menü öffnen"><Menu/></button></div>
    <div id="services-menu" hidden={!mega} className="mega-menu"><div className="mega-intro"><span className="eyebrow">DRAUSSEN. GUT AUFGEHOBEN.</span><h2>Alles im grünen Bereich.</h2><Link href="/leistungen" onClick={close} className="text-link">Alle Leistungen <ArrowRight size={17}/></Link></div><div className="mega-links">{services.map((s, i) => <Link href={`/leistungen/${s.slug}`} onClick={close} key={s.slug}><span className="index">{String(i + 1).padStart(2, '0')}</span>{s.shortTitle}<ArrowUpRight size={17}/></Link>)}</div></div>
    <dialog ref={dialog} className="mobile-dialog" onClick={e => { if (e.target === dialog.current) close() }}><div className="mobile-panel"><div className="mobile-panel-head"><Brand logo={logo}/><button onClick={close} aria-label="Menü schließen"><X/></button></div><nav aria-label="Mobile Hauptnavigation"><Link href="/" onClick={close}>Startseite</Link><details><summary>Leistungen <ChevronDown size={18}/></summary><Link href="/leistungen" onClick={close}>Alle Leistungen</Link>{services.map(s => <Link key={s.slug} href={`/leistungen/${s.slug}`} onClick={close}>{s.shortTitle}</Link>)}</details>{links.slice(1).map(link => <Link href={link.href} onClick={close} key={link.href}>{link.label}</Link>)}</nav><Link className="button" onClick={close} href="/angebot-anfragen">Angebot anfragen <ArrowUpRight size={18}/></Link><p className="mobile-tagline">Ihr Garten. Unsere Leidenschaft.</p></div></dialog>
  </header>
}
