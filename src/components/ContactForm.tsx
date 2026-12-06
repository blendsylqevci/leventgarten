'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { contactSchema } from '@/lib/validation'
import { createRequestId } from '@/lib/request-id'
import { Turnstile } from './Turnstile'
export function ContactForm({ siteKey, preview }: { siteKey?: string; preview: boolean }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const [token, setToken] = useState('')
  const [challenge, setChallenge] = useState(0)
  const [uncertain, setUncertain] = useState(false)
  const key = useRef('')
  const submittedData = useRef<ReturnType<typeof contactSchema.parse> | null>(null)
  const submitting = useRef(false)
  const errorElement = useRef<HTMLParagraphElement>(null)
  const showError = (message: string) => { setError(message); requestAnimationFrame(() => errorElement.current?.focus()) }
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting.current) return
    setError(''); const form = new FormData(event.currentTarget)
    try { if (!key.current) key.current = createRequestId() } catch { showError('Ihr Browser unterstützt die sichere Übermittlung nicht. Bitte verwenden Sie einen aktuellen Browser.'); return }
    const parsed = contactSchema.safeParse(uncertain && submittedData.current ? { ...submittedData.current, turnstileToken: token } : { ...Object.fromEntries(form), privacy: form.get('privacy') === 'on', idempotencyKey: key.current, turnstileToken: token })
    if (!parsed.success) { showError(parsed.error.issues[0].message); return }
    if (siteKey && !token) { showError('Bitte schließen Sie die Sicherheitsprüfung ab.'); return }
    submitting.current = true
    submittedData.current = parsed.data
    setBusy(true)
    let unknownStatus = true
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(parsed.data), signal: AbortSignal.timeout(30000) })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || typeof json.reference !== 'string' || !/^LG-[A-F0-9]{8}$/.test(json.reference)) {
        unknownStatus = res.status >= 500 || res.ok
        throw new Error(json.error || 'Die Nachricht konnte nicht übermittelt werden. Bitte versuchen Sie es erneut.')
      }
      setReference(json.reference)
    } catch (e) {
      if (unknownStatus) setUncertain(true)
      showError(e instanceof Error && e.name !== 'TimeoutError' && e.name !== 'TypeError' ? e.message : 'Die Verbindung wurde unterbrochen. Ihre Angaben bleiben erhalten. Bitte versuchen Sie es erneut.')
      setToken(''); setChallenge(value => value + 1)
    } finally { submitting.current = false; setBusy(false) }
  }
  if (reference) return <div className="form-card success-panel" role="status"><CheckCircle2 size={45}/><h2>Vielen Dank für Ihre Nachricht!</h2><p>Ihre Nachricht wurde erfolgreich übermittelt.</p><p>Vorgangsnummer: <strong>{reference}</strong></p>{preview && <p className="draft-note">Lokal gespeichert. E-Mail-Versand noch nicht eingerichtet.</p>}</div>
  return <form className="form-card" onSubmit={submit} aria-busy={busy}><h2>Schreiben Sie uns.</h2><fieldset disabled={busy || uncertain}><legend className="sr-only">Ihre Kontaktdaten und Nachricht</legend><div className="form-grid">{[['firstName', 'Vorname', 'given-name'], ['lastName', 'Nachname', 'family-name']].map(([name, label, ac]) => <label className="field" key={name}><span>{label} *</span><input name={name} autoComplete={ac} required minLength={2} maxLength={80}/></label>)}</div><div className="form-grid"><label className="field"><span>E-Mail *</span><input type="email" name="email" autoComplete="email" required maxLength={200}/></label><label className="field"><span>Telefonnummer (optional)</span><input type="tel" name="phone" autoComplete="tel" minLength={6} maxLength={40}/></label></div><label className="field"><span>Ihre Nachricht *</span><textarea name="message" required minLength={15} maxLength={5000}/></label><label className="checkbox-label"><input type="checkbox" name="privacy" required/><span>Ich habe die <Link href="/datenschutz" target="_blank" rel="noopener noreferrer">Datenschutzhinweise</Link> gelesen. Meine Angaben werden zur Bearbeitung der Anfrage verwendet. *</span></label><div className="honey" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div></fieldset><p className="form-note">* Pflichtfelder. Die Telefonnummer ist freiwillig und ermöglicht einen Rückruf.</p>{preview && <p className="draft-note">Lokale Vorschau: Bitte verwenden Sie ausschließlich Testdaten.</p>}{uncertain && <p className="form-note" role="status">Der Speicherstatus ist noch unklar. Ihre Angaben bleiben bis zur Bestätigung unverändert. Senden Sie dieselbe Nachricht erneut, damit keine doppelte Anfrage entsteht.</p>}<Turnstile key={challenge} siteKey={siteKey} onToken={setToken}/>{error && <p ref={errorElement} tabIndex={-1} className="form-error" role="alert">{error}</p>}<button className="button" type="submit" disabled={busy}>{busy ? 'Wird übermittelt …' : 'Nachricht senden'}<ArrowUpRight size={17}/></button></form>
}
