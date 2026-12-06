'use client'
import Script from 'next/script'
import { useRef, useEffect } from 'react'
declare global { interface Window { turnstile?: { render: (el: HTMLElement, options: Record<string, unknown>) => string; remove: (id: string) => void } } }
export function Turnstile({ siteKey, onToken }: { siteKey?: string; onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const callback = useRef(onToken)
  useEffect(() => { callback.current = onToken }, [onToken])
  const render = () => { if (siteKey && container.current && window.turnstile && widget.current === null) widget.current = window.turnstile.render(container.current, { sitekey: siteKey, language: 'de', action: 'enquiry', callback: (token: string) => callback.current(token), 'expired-callback': () => callback.current(''), 'error-callback': () => callback.current('') }) }
  useEffect(() => { return () => { if (widget.current && window.turnstile) window.turnstile.remove(widget.current) } }, [])
  if (!siteKey) return null
  return <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={render}/><div ref={container}/></>
}
