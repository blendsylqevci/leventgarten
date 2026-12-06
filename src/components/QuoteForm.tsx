'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown, Upload, X, Leaf, LockKeyhole, Pencil } from 'lucide-react'
import { quoteSchema, quoteInitial, customerTypes, frequencies, propertyTypes, MAX_FILES, allowedImageTypes, type QuoteData } from '@/lib/validation'
import { createRequestId } from '@/lib/request-id'
import { Turnstile } from './Turnstile'
import './quote-form.css'

const steps = ['Leistungen', 'Kundentyp', 'Ihr Objekt', 'Häufigkeit', 'Fotos', 'Wunschtermin', 'Kontaktdaten', 'Zusammenfassung']
const titles = ['Welche Leistung benötigen Sie?', 'Für wen dürfen wir tätig werden?', 'Erzählen Sie uns von Ihrem Objekt.', 'Wie oft wünschen Sie Unterstützung?', 'Ein Bild hilft uns weiter.', 'Wann passt es Ihnen?', 'Wie erreichen wir Sie?', 'Alles auf einen Blick.']
const descriptions = ['Sie können mehrere Leistungen auswählen.', 'Wählen Sie die passende Kundengruppe.', 'Je genauer Ihre Angaben, desto besser können wir Ihren Bedarf einschätzen.', 'Ihr Wunsch dient als Grundlage für die persönliche Abstimmung.', 'Optional: Zeigen Sie uns die Flächen, um die es geht.', 'Ihr Wunschtermin ist unverbindlich und wird persönlich abgestimmt.', 'Mit * gekennzeichnete Angaben sind erforderlich.', 'Bitte prüfen Sie Ihre Angaben. Sie können jeden Schritt noch ändern.']
type Errors = Record<string, string>
const stepFields = [['services'], ['customerType'], ['area', 'propertyType', 'location', 'description'], ['frequency'], [], ['preferredDate'], ['firstName', 'lastName', 'email', 'phone', 'company', 'additional'], ['privacy']]
type Photo = { file: File; url: string; name: string }
type Busy = 'photos' | 'submit' | null

export function QuoteForm({ services, initialService, siteKey, preview }: { services: { slug: string; title: string }[]; initialService?: string; siteKey?: string; preview: boolean }) {
  const [step, setStep] = useState(0)
  const [furthest, setFurthest] = useState(0)
  const [editing, setEditing] = useState(false)
  const [data, setData] = useState<QuoteData>({ ...quoteInitial, services: services.some(service => service.slug === initialService) ? [initialService!] : [] })
  const [privacy, setPrivacy] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [photos, setPhotos] = useState<Photo[]>([])
  const [busy, setBusy] = useState<Busy>(null)
  const [uncertain, setUncertain] = useState(false)
  const [progress, setProgress] = useState(0)
  const [reference, setReference] = useState('')
  const [challenge, setChallenge] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const key = useRef('')
  const photoRef = useRef<Photo[]>([])
  const busyRef = useRef<Busy>(null)
  const requestRef = useRef<XMLHttpRequest | null>(null)
  const mounted = useRef(true)
  const locked = Boolean(busy) || uncertain

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; requestRef.current?.abort(); photoRef.current.forEach(photo => URL.revokeObjectURL(photo.url)) }
  }, [])
  const work = (value: Busy) => { busyRef.current = value; setBusy(value) }
  const update = (name: keyof QuoteData, value: QuoteData[keyof QuoteData]) => {
    setData(current => ({ ...current, [name]: value }))
    setErrors(current => { const next = { ...current }; delete next[name]; if (!uncertain) delete next.submit; return next })
  }
  const focusError = (issues: Errors) => requestAnimationFrame(() => {
    const field = Object.keys(issues).find(name => name !== 'submit')
    const target = field ? form.current?.querySelector<HTMLElement>(`[name="${field}"]`) : form.current?.querySelector<HTMLElement>('.form-error')
    target?.focus(); target?.scrollIntoView({ behavior: 'instant', block: 'center' })
  })
  const goTo = (next: number, issues: Errors = {}) => {
    setStep(next); setErrors(issues)
    requestAnimationFrame(() => {
      if (Object.keys(issues).length) focusError(issues)
      else { heading.current?.focus(); form.current?.scrollIntoView({ behavior: 'instant', block: 'start' }) }
    })
  }
  const getErrors = (): Errors => {
    // Step validation does not allocate an identity. A secure key is created on submit.
    // An unchecked final acknowledgement must not suppress Zod's earlier date refinement.
    const result = quoteSchema.safeParse({ ...data, privacy: true, idempotencyKey: '00000000-0000-4000-8000-000000000000' })
    const issues: Errors = {}
    if (!result.success) for (const issue of result.error.issues) { const name = String(issue.path[0]); if (!issues[name]) issues[name] = issue.message }
    const acknowledgement = quoteSchema.shape.privacy.safeParse(privacy)
    if (!acknowledgement.success) issues.privacy = acknowledgement.error.issues[0].message
    return issues
  }
  const validate = (index = step) => {
    const relevant = Object.fromEntries(Object.entries(getErrors()).filter(([name]) => stepFields[index]?.includes(name)))
    setErrors(relevant)
    if (Object.keys(relevant).length) { focusError(relevant); return false }
    return true
  }
  const visit = (next: number) => {
    if (busyRef.current || uncertain || step === 8 || next > furthest || next === step) return
    if (next > step && !validate()) return
    setEditing(furthest === 7 && next < 7)
    goTo(next)
  }
  const addPhotos = async (files: FileList | null) => {
    if (!files?.length || busyRef.current || uncertain) return
    if (photos.length + files.length > MAX_FILES) { setErrors({ files: 'Sie können bis zu drei Fotos hinzufügen.' }); focusError({ files: '' }); return }
    work('photos'); setErrors({})
    const next: Photo[] = []
    try {
      for (const file of Array.from(files)) {
        if (!allowedImageTypes.includes(file.type) || !file.size || file.size > 8 * 1024 * 1024) throw new Error('Bitte verwenden Sie JPG-, PNG- oder WebP-Fotos bis 8 MB.')
        let bitmap: ImageBitmap
        try { bitmap = await createImageBitmap(file) } catch { throw new Error('Dieses Foto konnte nicht gelesen werden. Bitte wählen Sie eine andere Datei.') }
        if (bitmap.width * bitmap.height > 25000000) { bitmap.close(); throw new Error('Bitte verwenden Sie Fotos mit höchstens 25 Megapixeln.') }
        const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
        const canvas = document.createElement('canvas'); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale)
        const context = canvas.getContext('2d')
        if (!context) { bitmap.close(); throw new Error('Ihr Browser kann dieses Foto nicht vorbereiten.') }
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close()
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', .82))
        if (!blob || blob.size > 1024 * 1024) throw new Error('Dieses Bild ist zu groß. Bitte wählen Sie ein kleineres Foto.')
        const optimized = new File([blob], `gartenfoto-${photos.length + next.length + 1}.jpg`, { type: 'image/jpeg' })
        next.push({ file: optimized, url: URL.createObjectURL(optimized), name: file.name })
      }
      if (!mounted.current) { next.forEach(photo => URL.revokeObjectURL(photo.url)); return }
      const updated = [...photos, ...next]; setPhotos(updated); photoRef.current = updated
    } catch (error) {
      next.forEach(photo => URL.revokeObjectURL(photo.url))
      if (mounted.current) { setErrors({ files: error instanceof Error ? error.message : 'Das Foto konnte nicht gelesen werden.' }); focusError({ files: '' }) }
    } finally { if (mounted.current) work(null) }
  }
  const removePhoto = (index: number) => {
    if (locked || busyRef.current) return
    URL.revokeObjectURL(photos[index].url)
    const next = photos.filter((_, current) => current !== index)
    setPhotos(next); photoRef.current = next; setErrors({})
  }
  const resetSecurity = () => { setData(current => ({ ...current, turnstileToken: '' })); setChallenge(current => current + 1) }
  const submissionFailed = (message: string, unknown = false) => {
    if (!mounted.current) return
    work(null); requestRef.current = null
    if (unknown) setUncertain(true)
    setErrors({ submit: message }); resetSecurity(); focusError({ submit: message })
  }
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (busyRef.current || step === 8) return
    if (step < 7) {
      if (!validate()) return
      const next = editing ? 7 : step + 1
      setFurthest(current => Math.max(current, next)); setEditing(false); goTo(next)
      return
    }
    if (!key.current) {
      try { key.current = createRequestId() } catch { submissionFailed('Ihr Browser kann die Anfrage nicht sicher vorbereiten. Bitte kontaktieren Sie uns telefonisch.'); return }
    }
    const result = quoteSchema.safeParse({ ...data, privacy, idempotencyKey: key.current })
    if (!result.success) {
      const issues = getErrors()
      const firstStep = stepFields.findIndex(fields => fields.some(field => Boolean(issues[field])))
      if (firstStep >= 0 && !uncertain) { setEditing(firstStep < 7); goTo(firstStep, Object.fromEntries(Object.entries(issues).filter(([name]) => stepFields[firstStep].includes(name)))) }
      else { setErrors({ submit: result.error.issues[0].message }); focusError({ submit: '' }) }
      return
    }
    if (siteKey && !data.turnstileToken) { setErrors({ submit: 'Bitte schließen Sie die Sicherheitsprüfung ab. Ihre Angaben bleiben erhalten.' }); focusError({ submit: '' }); return }
    work('submit'); setErrors({}); setProgress(0)
    const body = new FormData(); body.set('data', JSON.stringify(result.data)); photos.forEach(photo => body.append('photos', photo.file))
    const xhr = new XMLHttpRequest(); requestRef.current = xhr
    xhr.open('POST', '/api/enquiries'); xhr.timeout = 60000
    xhr.upload.onprogress = event => { if (mounted.current && event.lengthComputable) setProgress(Math.round(event.loaded / event.total * 100)) }
    xhr.onload = () => {
      if (!mounted.current) return
      let response: { reference?: string; error?: string }
      try { response = JSON.parse(xhr.responseText) } catch { submissionFailed('Die Antwort konnte nicht gelesen werden. Bitte senden Sie dieselbe Anfrage erneut. Ihre Eingaben bleiben erhalten.', true); return }
      if (xhr.status >= 200 && xhr.status < 300 && typeof response.reference === 'string' && /^LG-[A-F0-9]{8}$/.test(response.reference)) {
        work(null); requestRef.current = null; setUncertain(false); setReference(response.reference); goTo(8)
      } else submissionFailed(response.error || 'Ihre Anfrage konnte nicht übermittelt werden. Bitte versuchen Sie es erneut.', xhr.status >= 500 || xhr.status < 200 || (xhr.status >= 200 && xhr.status < 300))
    }
    xhr.onerror = xhr.ontimeout = () => submissionFailed('Die Verbindung wurde unterbrochen. Der Speicherstatus ist noch unklar. Bitte senden Sie dieselbe Anfrage erneut; Ihre Eingaben bleiben erhalten.', true)
    try { xhr.send(body) } catch { submissionFailed('Die Übertragung konnte nicht gestartet werden. Bitte versuchen Sie es erneut.') }
  }
  const error = (name: string) => errors[name] ? <small id={`quote-${name}-error`} className="field-error">{errors[name]}</small> : null
  const field = (name: keyof QuoteData, label: string, type = 'text', optional = false) => <label className="field"><span>{label}{!optional && ' *'}</span><input name={name} type={type} value={String(data[name])} onChange={event => update(name, event.target.value)} required={!optional} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `quote-${name}-error` : undefined} inputMode={name === 'area' ? 'decimal' : undefined} autoComplete={{ firstName: 'given-name', lastName: 'family-name', email: 'email', phone: 'tel', company: 'organization', location: 'street-address' }[name as string]} maxLength={name === 'area' ? 10 : name === 'firstName' || name === 'lastName' ? 80 : name === 'email' || name === 'company' ? 200 : name === 'phone' ? 40 : 250}/>{error(name)}</label>
  const dateLabel = data.preferredDate ? new Date(`${data.preferredDate}T12:00:00`).toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' }) : 'Noch nicht gewählt'
  const review = [
    ['Leistungen', data.services.map(slug => services.find(service => service.slug === slug)?.title).join(', '), 0], ['Kundentyp', data.customerType, 1],
    ['Ihr Objekt', `${data.propertyType}\n${data.location}${data.area ? ` · ca. ${data.area} m²` : ''}\n${data.description}`, 2],
    ['Häufigkeit', data.frequency, 3], ['Fotos', `${photos.length} Foto${photos.length === 1 ? '' : 's'} hinzugefügt`, 4],
    ['Wunschtermin', data.flexible ? 'Flexibel – nach Absprache' : dateLabel, 5], ['Kontakt', `${data.firstName} ${data.lastName}\n${data.company ? `${data.company}\n` : ''}${data.email}${data.phone ? `\n${data.phone}` : ''}${data.additional ? `\n${data.additional}` : ''}`, 6],
  ] as const
  const currentIssues = getErrors()
  return <div className="quote-layout quote-wizard wrap"><aside className="quote-sidebar"><div className="quote-sidebar-heading">IHRE ANFRAGE</div><ol className="quote-steps" aria-label="Fortschritt Ihrer Anfrage">{steps.map((title, index) => {
    const complete = step === 8 || (index < furthest && !stepFields[index].some(field => Boolean(currentIssues[field])))
    return <li key={title} className={index === step ? 'current' : complete ? 'complete' : ''}><button type="button" onClick={() => visit(index)} disabled={locked || index > furthest || index === step || step === 8} aria-current={index === step ? 'step' : undefined} aria-label={`Schritt ${index + 1}: ${title}${complete ? ', abgeschlossen' : ''}`}><span className="quote-step-number">{complete ? <Check size={13}/> : index + 1}</span><span className="quote-step-label">{title}</span></button></li>
  })}</ol><div className={`quote-confirmation-marker ${step === 8 ? 'is-confirmed' : ''}`}><CheckCircle2 size={18}/><span>{step === 8 ? 'Anfrage bestätigt' : 'Bestätigung nach dem Absenden'}</span></div><p className="quote-sidebar-note"><LockKeyhole size={17}/>Ganz ohne Verpflichtung.<br/>Wir prüfen Ihre Anfrage und besprechen die Möglichkeiten persönlich mit Ihnen.</p></aside><form ref={form} className="quote-panel" onSubmit={submit} noValidate aria-busy={Boolean(busy)} style={{ scrollMarginTop: 115 }}>
    {step < 8 ? <><div className="quote-progress-label"><span className="step-kicker">SCHRITT {String(step + 1).padStart(2, '0')} VON 08</span><span>{steps[step]}</span></div><div className="quote-progress-track" role="progressbar" aria-label="Fortschritt Ihrer Anfrage" aria-valuemin={1} aria-valuemax={8} aria-valuenow={step + 1} aria-valuetext={`Schritt ${step + 1} von 8: ${steps[step]}`}><span style={{ width: `${(step + 1) / 8 * 100}%` }}/></div><h2 ref={heading} tabIndex={-1}>{titles[step]}</h2><p className="step-description">{descriptions[step]}</p>{editing && <p className="quote-editing-note"><Pencil size={14}/>Nach Ihrer Änderung gelangen Sie direkt zur Zusammenfassung.</p>}</> : <div className="success-panel" role="status"><CheckCircle2 size={55} strokeWidth={1}/><span className="step-kicker">ANFRAGE BESTÄTIGT</span><h2 ref={heading} tabIndex={-1}>Vielen Dank für Ihre Anfrage!</h2><p>Ihre Anfrage wurde erfolgreich übermittelt. Wir werden uns mit Ihnen in Verbindung setzen.</p><p>Ihre Vorgangsnummer: <strong>{reference}</strong></p>{preview && <p className="draft-note">Lokaler Funktionstest: Die Anfrage ist in der lokalen Datenbank gespeichert. Ein E-Mail-Versand ist noch nicht eingerichtet.</p>}<Link className="button" href="/">Zur Startseite <ArrowRight size={17}/></Link></div>}
    <fieldset className="quote-fields" disabled={locked}>
      {step === 0 && <><div className="option-grid">{services.map(service => <label className="option-card" key={service.slug}><input name="services" type="checkbox" checked={data.services.includes(service.slug)} onChange={event => update('services', event.target.checked ? [...data.services, service.slug] : data.services.filter(value => value !== service.slug))} aria-invalid={Boolean(errors.services)} aria-describedby={errors.services ? 'quote-services-error' : undefined}/><Leaf size={19}/><span>{service.title}</span></label>)}</div>{error('services')}{!services.length && <p>Bitte kontaktieren Sie uns telefonisch, um Ihren Bedarf abzustimmen.</p>}</>}
      {step === 1 && <><div className="option-grid">{customerTypes.map(type => <label className="option-card" key={type}><input type="radio" name="customerType" checked={data.customerType === type} onChange={() => update('customerType', type)}/>{type}</label>)}</div>{error('customerType')}</>}
      {step === 2 && <><div className="form-grid">{field('area', 'Ungefähre Fläche in m²', 'text', true)}<label className="field"><span>Objektart *</span><span className="quote-select-wrap"><select name="propertyType" value={data.propertyType} onChange={event => update('propertyType', event.target.value as QuoteData['propertyType'])} required aria-invalid={Boolean(errors.propertyType)} aria-describedby={errors.propertyType ? 'quote-propertyType-error' : 'quote-propertyType-help'}><option value="" disabled>Objektart auswählen</option>{propertyTypes.map(type => <option key={type}>{type}</option>)}</select><ChevronDown size={18} aria-hidden="true"/></span>{error('propertyType')}<small id="quote-propertyType-help">Wählen Sie die Kategorie, die am besten zu Ihrem Objekt passt.</small></label></div>{field('location', 'Adresse oder Postleitzahl')}<label className="field"><span>Was dürfen wir für Sie tun? *</span><textarea name="description" value={data.description} onChange={event => update('description', event.target.value)} required maxLength={5000} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'quote-description-error' : undefined} placeholder="Beschreiben Sie Ihre Flächen und die gewünschten Arbeiten."/>{error('description')}</label></>}
      {step === 3 && <><div className="option-grid">{frequencies.map(frequency => <label className="option-card" key={frequency}><input type="radio" name="frequency" checked={data.frequency === frequency} onChange={() => update('frequency', frequency)}/>{frequency}</label>)}</div>{error('frequency')}</>}
      {step === 4 && <><label className="upload-zone"><Upload size={30} strokeWidth={1.2}/><span>Fotos auswählen</span><small>Bis zu 3 Fotos · JPG, PNG oder WebP · je max. 8 MB<br/>Ihre Fotos werden vor dem Versand verkleinert.</small><input name="files" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-invalid={Boolean(errors.files)} aria-describedby={errors.files ? 'quote-files-error' : 'quote-photo-help'} onChange={event => { void addPhotos(event.target.files); event.target.value = '' }}/></label>{error('files')}{busy === 'photos' && <p role="status" className="form-note">Ihre Fotos werden vorbereitet …</p>}<div className="upload-previews">{photos.map((photo, index) => <div className="upload-preview" key={photo.url}><Image unoptimized width={300} height={200} src={photo.url} alt={`Ihr ausgewähltes Gartenfoto ${index + 1}`}/><button type="button" aria-label={`Foto ${index + 1} entfernen`} onClick={() => removePhoto(index)}><X size={14}/></button><p>{photo.name}</p></div>)}</div><p className="form-note" id="quote-photo-help">Bitte laden Sie nur Fotos hoch, für die Sie die erforderlichen Rechte besitzen. Vermeiden Sie erkennbare Personen und unnötige persönliche Angaben. Ihre Fotos sind nicht öffentlich sichtbar.</p></>}
      {step === 5 && <><div className="option-grid"><label className="option-card"><input type="radio" name="schedule" checked={data.flexible} onChange={() => update('flexible', true)}/>Ich bin zeitlich flexibel</label><label className="option-card"><input type="radio" name="schedule" checked={!data.flexible} onChange={() => update('flexible', false)}/>Ich habe einen Wunschtermin</label></div>{!data.flexible && <label className="field"><span>Ihr Wunschtermin *</span><input type="date" name="preferredDate" value={data.preferredDate} min={new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })} onChange={event => update('preferredDate', event.target.value)} required aria-invalid={Boolean(errors.preferredDate)} aria-describedby={errors.preferredDate ? 'quote-preferredDate-error' : undefined}/>{error('preferredDate')}</label>}</>}
      {step === 6 && <><div className="form-grid">{field('firstName', 'Vorname')}{field('lastName', 'Nachname')}</div>{field('company', 'Firmenname (optional)', 'text', true)}<div className="form-grid">{field('email', 'E-Mail', 'email')}{field('phone', 'Telefonnummer (optional)', 'tel', true)}</div><label className="field"><span>Weitere Informationen (optional)</span><textarea name="additional" value={data.additional} onChange={event => update('additional', event.target.value)} maxLength={3000} aria-invalid={Boolean(errors.additional)} aria-describedby={errors.additional ? 'quote-additional-error' : undefined}/>{error('additional')}</label></>}
      {step === 7 && <><div className="quote-review">{review.map(([label, value, index]) => <div className="review-row" key={label}><span>{label}</span><p>{value}</p><button type="button" onClick={() => { setEditing(true); goTo(index) }} aria-label={`${label} ändern`}>Ändern<Pencil size={12}/></button></div>)}</div><label className="checkbox-label"><input name="privacy" type="checkbox" checked={privacy} onChange={event => { setPrivacy(event.target.checked); setErrors({}) }} aria-invalid={Boolean(errors.privacy)} aria-describedby={errors.privacy ? 'quote-privacy-error' : undefined}/><span>Ich habe die <Link href="/datenschutz" target="_blank" rel="noopener noreferrer">Datenschutzhinweise</Link> gelesen. Meine Angaben werden zur Bearbeitung meiner Anfrage verwendet. *</span></label>{error('privacy')}<p className="form-note">Mit dem Absenden stellen Sie eine unverbindliche Anfrage. Ein Auftrag kommt erst nach einer gesonderten Vereinbarung zustande.</p>{preview && <p className="draft-note">Lokale Vorschau: Bitte verwenden Sie für Funktionstests ausschließlich Testdaten.</p>}</>}
      <div className="honey" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={data.website} onChange={event => update('website', event.target.value)}/></label></div>
    </fieldset>
    {step === 7 && <Turnstile key={challenge} siteKey={siteKey} onToken={token => update('turnstileToken', token)}/>}
    {errors.submit && <div role="alert" className="form-error" tabIndex={-1}>{errors.submit}</div>}{uncertain && <p className="form-note quote-retry-note">Bis der Speicherstatus geklärt ist, bleiben Ihre Angaben unverändert. Mit erneutem Senden wird dieselbe Anfrage geprüft.</p>}{busy === 'submit' && <div role="status"><progress className="upload-progress" aria-label="Übertragung Ihrer Anfrage" value={progress} max={100}/><p className="form-note">{progress < 100 ? `Ihre Anfrage wird übertragen: ${progress} %` : 'Ihre Anfrage wird sicher gespeichert …'}</p></div>}
    {step < 8 && <div className="quote-actions">{step > 0 ? <button type="button" className="back-button" onClick={() => goTo(step - 1)} disabled={locked}><ArrowLeft size={16}/>{editing ? 'Vorheriger Schritt' : 'Zurück'}</button> : <span/>}<button className="button" type="submit" disabled={Boolean(busy) || !services.length}>{busy ? 'Bitte warten …' : step === 7 ? uncertain ? 'Anfrage erneut senden' : 'Anfrage unverbindlich senden' : editing ? 'Zur Zusammenfassung' : 'Weiter'}<ArrowRight size={17}/></button></div>}
  </form></div>
}
