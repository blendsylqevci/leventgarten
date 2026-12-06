'use client'

import Link from 'next/link'
import { createContext, useContext, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { ShieldCheck, X } from 'lucide-react'
import styles from './privacy-consent.module.css'

function keepModalFocus(event: React.KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab') return
  const modal = event.currentTarget
  const controls = [...modal.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(element => element.getClientRects().length > 0)
  const first = controls[0]
  const last = controls.at(-1)
  if (!first || !last) { event.preventDefault(); modal.focus(); return }
  if (event.shiftKey && (document.activeElement === first || document.activeElement === modal)) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && (document.activeElement === last || document.activeElement === modal)) { event.preventDefault(); first.focus() }
}

const COOKIE_NAME = 'levent_privacy'
const CONSENT_VERSION = 1
const LIFETIME_SECONDS = 180 * 24 * 60 * 60
const CHANGE_EVENT = 'levent-privacy-change'
type Choice = { version: number; maps: boolean; updatedAt: number; expiresAt: number }
let sessionChoice = ''

function readSnapshot() {
  const stored = document.cookie.split('; ').find(item => item.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1)
  const value = stored || sessionChoice
  return parseChoice(value) ? value : ''
}
function readServerSnapshot(): string | null { return null }
function subscribe(listener: () => void) {
  const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CHANGE_EVENT)
  if (channel) channel.onmessage = listener
  const expirationCheck = window.setInterval(listener, 60_000)
  window.addEventListener(CHANGE_EVENT, listener)
  window.addEventListener('focus', listener)
  window.addEventListener('pageshow', listener)
  return () => { channel?.close(); window.clearInterval(expirationCheck); window.removeEventListener(CHANGE_EVENT, listener); window.removeEventListener('focus', listener); window.removeEventListener('pageshow', listener) }
}
function parseChoice(raw: string | null): Choice | null {
  if (!raw) return null
  try {
    const value = JSON.parse(decodeURIComponent(raw))
    if (value.version !== CONSENT_VERSION || typeof value.maps !== 'boolean' || typeof value.updatedAt !== 'number' || typeof value.expiresAt !== 'number' || value.expiresAt <= Date.now()) return null
    return value
  } catch { return null }
}
function saveChoice(maps: boolean) {
  const now = Date.now()
  const value: Choice = { version: CONSENT_VERSION, maps, updatedAt: now, expiresAt: now + LIFETIME_SECONDS * 1000 }
  const encoded = encodeURIComponent(JSON.stringify(value))
  document.cookie = `${COOKIE_NAME}=${encoded}; Path=/; Max-Age=${LIFETIME_SECONDS}; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`
  // If the browser refuses storage, keep the choice only for this open page.
  sessionChoice = document.cookie.includes(`${COOKIE_NAME}=${encoded}`) ? '' : encoded
  window.dispatchEvent(new Event(CHANGE_EVENT))
  if (typeof BroadcastChannel !== 'undefined') { const channel = new BroadcastChannel(CHANGE_EVENT); channel.postMessage('changed'); channel.close() }
}

type PrivacyContextValue = { mapsAllowed: boolean; ready: boolean; hasChoice: boolean; allowMaps: () => void; openPreferences: () => void }
const PrivacyContext = createContext<PrivacyContextValue | null>(null)

export function usePrivacyConsent() {
  const context = useContext(PrivacyContext)
  if (!context) throw new Error('PrivacyConsentProvider is required around this component.')
  return context
}

export function PrivacyConsentProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, readSnapshot, readServerSnapshot)
  const choice = parseChoice(raw)
  const ready = raw !== null
  const mapsAllowed = choice?.maps === true
  const dialog = useRef<HTMLDialogElement>(null)
  const [draftMaps, setDraftMaps] = useState(false)
  const openPreferences = () => { setDraftMaps(mapsAllowed); dialog.current?.showModal() }
  const choose = (maps: boolean) => { saveChoice(maps); dialog.current?.close() }
  return <PrivacyContext.Provider value={{ mapsAllowed, ready, hasChoice: Boolean(choice), allowMaps: () => choose(true), openPreferences }}>
    {children}
    {ready && !choice && <aside className={styles.banner} aria-label="Cookie-Auswahl">
      <div className={styles.bannerCopy}><ShieldCheck size={23} aria-hidden="true"/><div><h2>Ihre Privatsphäre. Ihre Entscheidung.</h2><p>Wir speichern Ihre Datenschutzauswahl in einem notwendigen Cookie. Google Maps laden wir nur mit Ihrer Zustimmung. Dabei erhält Google unter anderem Ihre IP-Adresse und Browserinformationen. Sie können Ihre Auswahl jederzeit ändern.</p><div className={styles.legalLinks}><Link href="/datenschutz">Datenschutz</Link><Link href="/impressum">Impressum</Link></div></div></div>
      <div className={styles.actions}><button type="button" className={styles.choiceButton} onClick={() => choose(false)}>Nur notwendige</button><button type="button" className={styles.choiceButton} onClick={() => choose(true)}>Alle erlauben</button><button type="button" className={styles.settingsButton} onClick={openPreferences}>Einstellungen</button></div>
    </aside>}
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="privacy-dialog-title" onKeyDown={keepModalFocus} onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      <div className={styles.dialogContent}>
        <button type="button" className={styles.closeButton} onClick={() => dialog.current?.close()} aria-label="Datenschutzeinstellungen schließen"><X size={22}/></button>
        <span className={styles.eyebrow}>IHRE DATENSCHUTZAUSWAHL</span>
        <h2 id="privacy-dialog-title">Sie bestimmen,<br/>was geladen wird.</h2>
        <p className={styles.dialogIntro}>Optionale Inhalte bleiben ausgeschaltet, bis Sie zustimmen. Ihre Auswahl wird für 180 Tage gespeichert und kann jederzeit über „Cookie-Einstellungen“ im Seitenfuß geändert oder widerrufen werden.</p>
        <div className={styles.category}><div><h3>Notwendige Funktionen</h3><p>Speichert Ihre Datenschutzauswahl und ermöglicht grundlegende Website-Funktionen. Diese Funktionen lassen sich hier nicht deaktivieren.</p></div><span className={styles.required}>Immer aktiv</span></div>
        <div className={styles.category}><div><h3 id="maps-choice-title">Google Maps</h3><p id="maps-choice-description">Zeigt unseren Standort und auf Wunsch eine Kartenansicht von Google. Anbieter: Google Ireland Limited. Beim Laden werden unter anderem Ihre IP-Adresse und Browserinformationen an Google übertragen. Eine Verarbeitung in Drittländern ist möglich. Weitere Informationen finden Sie in unserer <Link href="/datenschutz">Datenschutzerklärung</Link>.</p></div><label className={styles.toggle}><input type="checkbox" checked={draftMaps} onChange={event => setDraftMaps(event.target.checked)} aria-labelledby="maps-choice-title" aria-describedby="maps-choice-description"/><span aria-hidden="true"/></label></div>
        <p className={styles.withdrawal}>Wenn Sie Google Maps ausschalten und Ihre Auswahl speichern, entfernen wir die eingebettete Karte. Bereits übermittelte Daten können dadurch nicht zurückgeholt werden.</p>
        <div className={styles.dialogActions}><button type="button" className={styles.choiceButton} onClick={() => choose(false)}>Nur notwendige</button><button type="button" className={styles.choiceButton} onClick={() => choose(true)}>Alle erlauben</button><button type="button" className={styles.saveButton} onClick={() => choose(draftMaps)}>Auswahl speichern</button></div>
        <div className={styles.legalLinks}><Link href="/datenschutz" onClick={() => dialog.current?.close()}>Datenschutz</Link><Link href="/impressum" onClick={() => dialog.current?.close()}>Impressum</Link></div>
      </div>
    </dialog>
  </PrivacyContext.Provider>
}

export function PrivacySettingsButton({ className = '', children = 'Cookie-Einstellungen' }: { className?: string; children?: ReactNode }) {
  const { openPreferences } = usePrivacyConsent()
  return <button type="button" className={`${styles.footerButton} ${className}`} onClick={openPreferences}>{children}</button>
}
