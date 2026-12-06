'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowUpRight, ChevronLeft, X } from 'lucide-react'
import { whatsappURL } from '@/lib/contact-links'
import { usePrivacyConsent } from './PrivacyConsent'
import { WhatsAppIcon } from './WhatsAppIcon'
import { BrandMark } from './BrandMark'
import styles from './whatsapp-chat.module.css'

export function WhatsAppChat({ phone }: { phone?: string | null }) {
  const { ready, hasChoice } = usePrivacyConsent()
  const [open, setOpen] = useState(false)
  const [greetingDismissed, setGreetingDismissed] = useState(false)
  const [message, setMessage] = useState('')
  const widget = useRef<HTMLElement>(null)
  const launcher = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const id = useId()
  const panelID = `${id}-panel`
  const messageID = `${id}-message`
  const hintID = `${id}-hint`
  const destination = whatsappURL(phone, message.trim())

  useEffect(() => {
    if (open) heading.current?.focus({ preventScroll: true })
  }, [open])

  useEffect(() => {
    const field = input.current
    if (!field) return
    field.style.height = '44px'
    field.style.height = `${Math.min(field.scrollHeight + 2, 104)}px`
  }, [message, open])

  useEffect(() => {
    if (!ready || !hasChoice) return
    const dismissWhileWriting = (event: FocusEvent) => {
      const target = event.target
      if (target instanceof Element && !widget.current?.contains(target)
        && target.matches('input, textarea, select, [contenteditable="true"]')) {
        setGreetingDismissed(true)
      }
    }
    document.addEventListener('focusin', dismissWhileWriting)
    return () => document.removeEventListener('focusin', dismissWhileWriting)
  }, [ready, hasChoice])

  function openChat() {
    setGreetingDismissed(true)
    setOpen(true)
  }
  function closeChat() {
    setOpen(false)
    launcher.current?.focus({ preventScroll: true })
  }
  function dismissGreeting() {
    setGreetingDismissed(true)
    launcher.current?.focus({ preventScroll: true })
  }
  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      event.stopPropagation()
      closeChat()
    }
  }

  if (!ready || !hasChoice || !destination) return null

  return <aside ref={widget} className={styles.widget} aria-label="Kontakt über WhatsApp" data-whatsapp-widget onKeyDown={onKeyDown}>
    {!open && !greetingDismissed && <div className={styles.greeting}>
      <button type="button" className={styles.greetingOpen} onClick={openChat} aria-haspopup="dialog">
        <strong>Willkommen bei Levent Garten!</strong>
        <span>Wie können wir Ihnen helfen?</span>
      </button>
      <button type="button" className={styles.dismissGreeting} aria-label="Begrüßung ausblenden" onClick={dismissGreeting}><X size={16} aria-hidden="true"/></button>
    </div>}

    {open && <section id={panelID} className={styles.panel} role="dialog" aria-modal="false" aria-label="WhatsApp-Kontakt">
      <div className={styles.header}>
        <button type="button" className={styles.close} aria-label="WhatsApp-Chat schließen" onClick={closeChat}><ChevronLeft size={28} strokeWidth={2.2} aria-hidden="true"/></button>
        <span className={styles.avatar}><BrandMark width={27} height={30}/></span>
        <div><h2 ref={heading} tabIndex={-1}>Levent Garten</h2><p>Kontakt über WhatsApp</p></div>
        <WhatsAppIcon className={styles.headerMark} size={21}/>
      </div>
      <div className={styles.body}>
        <span className={styles.chatLabel}>Chat starten</span>
        <div className={styles.welcome}><strong>Willkommen bei Levent Garten!</strong><p>Wie können wir Ihnen helfen? Erzählen Sie uns von Ihrem Garten oder Ihrem Vorhaben.</p></div>
      </div>
      <div className={styles.composer}>
        <label className={styles.fieldLabel} htmlFor={messageID}>Ihre Nachricht</label>
        <div className={styles.inputRow}>
          <textarea ref={input} id={messageID} value={message} onChange={event => setMessage(event.target.value.slice(0, 1500))} maxLength={1500} rows={1} placeholder="Nachricht schreiben …" aria-describedby={hintID}/>
          {message.trim() ? <a className={styles.continue} href={destination} target="_blank" rel="noopener noreferrer" aria-label="In WhatsApp weiter" title="In WhatsApp weiter"><ArrowUpRight size={23} strokeWidth={2.3} aria-hidden="true"/></a> : <button type="button" className={styles.continue} aria-label="In WhatsApp weiter" title="In WhatsApp weiter" disabled><ArrowUpRight size={23} strokeWidth={2.3} aria-hidden="true"/></button>}
        </div>
        <p id={hintID} className={styles.hint}>WhatsApp öffnet sich mit Ihrer Nachricht. Dort senden Sie sie ab.</p>
        <div className={styles.composerMeta}><Link className={styles.privacy} href="/datenschutz#whatsapp" onClick={closeChat}>Datenschutzhinweise</Link>{message.length > 1200 && <span className={styles.counter}>{message.length} / 1500</span>}</div>
      </div>
    </section>}

    <button ref={launcher} type="button" className={styles.launcher} aria-label={open ? 'WhatsApp-Chat schließen' : 'WhatsApp-Chat öffnen'} aria-expanded={open} aria-haspopup="dialog" aria-controls={open ? panelID : undefined} onClick={open ? closeChat : openChat}>
      {open ? <X size={27} aria-hidden="true"/> : <WhatsAppIcon size={31}/>}
    </button>
  </aside>
}
